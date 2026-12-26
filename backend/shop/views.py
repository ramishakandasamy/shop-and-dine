from django.db.models import Q
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import Product, Restaurant, MenuItem, Order
from .serializers import (
    RegisterSerializer,
    UserSerializer,
    ProductSerializer,
    RestaurantSerializer,
    MenuItemSerializer,
    OrderSerializer,
)


class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_staff)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def current_user(request):
    return Response(UserSerializer(request.user).data)


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Product.objects.all()
        search = self.request.query_params.get('search', '').strip()
        category = self.request.query_params.get('category', '').strip()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )
        if category and category != 'All':
            queryset = queryset.filter(category__iexact=category)
        return queryset


class RestaurantViewSet(viewsets.ModelViewSet):
    serializer_class = RestaurantSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Restaurant.objects.prefetch_related('menu_items').all()
        search = self.request.query_params.get('search', '').strip()
        cuisine = self.request.query_params.get('cuisine', '').strip()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(cuisine__icontains=search)
                | Q(menu_items__name__icontains=search)
            ).distinct()
        if cuisine and cuisine != 'All':
            queryset = queryset.filter(cuisine__iexact=cuisine)
        return queryset


class MenuItemViewSet(viewsets.ModelViewSet):
    queryset = MenuItem.objects.select_related('restaurant').all()
    serializer_class = MenuItemSerializer
    permission_classes = [IsAdminOrReadOnly]


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        base = Order.objects.select_related('user').prefetch_related('items')
        if self.request.user.is_staff:
            return base.all()
        return base.filter(user=self.request.user)

    def partial_update(self, request, *args, **kwargs):
        if not request.user.is_staff:
            return Response(
                {'detail': 'Only admin users can update order status.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        order = self.get_object()
        new_status = request.data.get('status')
        valid_statuses = {choice[0] for choice in Order.STATUS_CHOICES}
        if new_status not in valid_statuses:
            return Response(
                {'detail': 'Invalid status value.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        order.status = new_status
        order.save(update_fields=['status'])
        return Response(self.get_serializer(order).data)
