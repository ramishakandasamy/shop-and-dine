from decimal import Decimal
from django.contrib.auth.models import User
from django.db import transaction
from rest_framework import serializers
from .models import Product, Restaurant, MenuItem, Order, OrderItem


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name']

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'is_staff']


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'


class MenuItemSerializer(serializers.ModelSerializer):
    restaurant_name = serializers.ReadOnlyField(source='restaurant.name')

    class Meta:
        model = MenuItem
        fields = '__all__'


class RestaurantSerializer(serializers.ModelSerializer):
    menu_items = MenuItemSerializer(many=True, read_only=True)

    class Meta:
        model = Restaurant
        fields = '__all__'


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['id', 'item_type', 'item_name', 'price', 'quantity']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)
    username = serializers.ReadOnlyField(source='user.username')

    class Meta:
        model = Order
        fields = [
            'id',
            'username',
            'delivery_address',
            'phone',
            'total_amount',
            'status',
            'payment_method',
            'created_at',
            'items',
        ]
        read_only_fields = ['total_amount', 'payment_method', 'created_at']

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("Order must contain at least one item.")
        for item in value:
            if item['quantity'] < 1:
                raise serializers.ValidationError("Item quantity must be at least 1.")
            if Decimal(str(item['price'])) < 0:
                raise serializers.ValidationError("Item price cannot be negative.")
        return value

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop('items')
        validated_data.pop('status', None)  # Force Pending on creation
        user = self.context['request'].user
        total = sum(
            Decimal(str(item['price'])) * int(item['quantity'])
            for item in items_data
        )
        order = Order.objects.create(
            user=user,
            total_amount=total,
            status='Pending',
            payment_method='Cash on Delivery',
            **validated_data,
        )
        OrderItem.objects.bulk_create([
            OrderItem(order=order, **item) for item in items_data
        ])
        return order
