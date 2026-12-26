from django.core.management.base import BaseCommand
from shop.models import Product, Restaurant, MenuItem


class Command(BaseCommand):
    help = 'Seed the database with sample products, restaurants, and menu items'

    def handle(self, *args, **options):
        products = [
            {
                'name': 'Wireless Noise-Canceling Headphones',
                'category': 'Electronics',
                'description': 'Over-ear Bluetooth headphones with 30-hour battery life and rich bass.',
                'price': 2499.00,
                'stock': 25,
                'image_url': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
            },
            {
                'name': 'Smart Fitness Watch',
                'category': 'Electronics',
                'description': 'Track heart rate, steps, sleep cycles, and notifications seamlessly.',
                'price': 3199.00,
                'stock': 18,
                'image_url': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
            },
            {
                'name': 'Organic Coffee Beans (500g)',
                'category': 'Groceries',
                'description': 'Medium-roast single-origin Arabica beans with smooth chocolate notes.',
                'price': 549.00,
                'stock': 60,
                'image_url': 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=600&q=80',
            },
            {
                'name': 'Minimalist Leather Backpack',
                'category': 'Accessories',
                'description': 'Water-resistant everyday backpack with padded 15-inch laptop sleeve.',
                'price': 1899.00,
                'stock': 14,
                'image_url': 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80',
            },
            {
                'name': 'Ceramic Pour-Over Kettle',
                'category': 'Home & Kitchen',
                'description': 'Precision gooseneck kettle built for even coffee extraction.',
                'price': 1299.00,
                'stock': 30,
                'image_url': 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=600&q=80',
            },
            {
                'name': 'Insulated Stainless Bottle',
                'category': 'Home & Kitchen',
                'description': 'Keeps drinks cold for 24 hours and hot for 12 hours.',
                'price': 699.00,
                'stock': 45,
                'image_url': 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=80',
            },
        ]

        for p in products:
            Product.objects.get_or_create(name=p['name'], defaults=p)

        restaurants_data = [
            {
                'name': 'Spice Route Kitchen',
                'cuisine': 'South Indian',
                'address': '14 MG Road, City Center',
                'rating': 4.8,
                'image_url': 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
                'items': [
                    ('Ghee Roast Masala Dosa', 'Crispy fermented crepe filled with spiced potato masala.', 140.00, True),
                    ('Chettinad Chicken Biryani', 'Aromatic basmati rice slow-cooked with roasted spices.', 280.00, False),
                    ('Filter Coffee', 'Authentic brass-tumbler South Indian decoction coffee.', 60.00, True),
                ],
            },
            {
                'name': 'Bella Napoli Pizzeria',
                'cuisine': 'Italian',
                'address': '88 Park Avenue, Downtown',
                'rating': 4.6,
                'image_url': 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
                'items': [
                    ('Margherita Wood-Fired Pizza', 'San Marzano tomatoes, fresh mozzarella, and basil.', 320.00, True),
                    ('Truffle Mushroom Pasta', 'Creamy fettuccine tossed with wild mushrooms and herbs.', 360.00, True),
                    ('Classic Tiramisu', 'Espresso-soaked ladyfingers layered with mascarpone.', 220.00, True),
                ],
            },
        ]

        for r_data in restaurants_data:
            items = r_data.pop('items')
            restaurant, _ = Restaurant.objects.get_or_create(name=r_data['name'], defaults=r_data)
            for name, desc, price, is_veg in items:
                MenuItem.objects.get_or_create(
                    restaurant=restaurant,
                    name=name,
                    defaults={
                        'description': desc,
                        'price': price,
                        'is_veg': is_veg,
                        'is_available': True,
                    },
                )

        self.stdout.write(self.style.SUCCESS('Sample data seeded successfully!'))
