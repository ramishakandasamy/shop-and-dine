from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    register_user,
    current_user,
    ProductViewSet,
    RestaurantViewSet,
    MenuItemViewSet,
    OrderViewSet,
)

router = DefaultRouter()
router.register('products', ProductViewSet, basename='product')
router.register('restaurants', RestaurantViewSet, basename='restaurant')
router.register('menu-items', MenuItemViewSet, basename='menuitem')
router.register('orders', OrderViewSet, basename='order')

urlpatterns = [
    path('auth/register/', register_user, name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/me/', current_user, name='current_user'),
    path('', include(router.urls)),
]
