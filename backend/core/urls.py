from django.urls import path
from . import views
from . import views_admin_owner

urlpatterns = [
    # Auth
    path('register/', views.RegisterAPIView.as_view(), name='register'),
    path('profile/', views.UserProfileAPIView.as_view(), name='profile'),
    path('order/<int:order_id>/cancel/', views.CancelOrderAPIView.as_view(), name='cancel-order'),

    path('restaurants/', views.RestaurantListAPIView.as_view(), name='restaurants-list'),
    path('restaurants/<int:restaurant_id>/', views.RestaurantDetailAPIView.as_view(), name='restaurant-detail'),
    path('menu/<int:restaurant_id>/', views.MenuListAPIView.as_view(), name='menu-list'),

    # Menu item CRUD
    path('menu/item/', views.MenuItemCreateAPIView.as_view(), name='menu-item-create'),
    path('menu/item/<int:pk>/', views.MenuItemDetailAPIView.as_view(), name='menu-item-detail'),

    path('like/<int:menu_item_id>/', views.LikeAPIView.as_view(), name='menu-like'),
    path('like/<int:menu_item_id>/list/', views.MenuItemLikesAPIView.as_view(), name='menu-like-list'),
    path('food/recommendations/', views.FoodRecommendationAPIView.as_view(), name='food-recommendations'),
    path('payment/recommendation/', views.PaymentRecommendationAPIView.as_view(), name='payment-recommendation'),
    path('payment/create/', views.PaymentCreateAPIView.as_view(), name='payment-create'),
    path('order/', views.OrderListCreateAPIView.as_view(), name='order-list-create'),
    path('order/<int:order_id>/', views.OrderDetailAPIView.as_view(), name='order-detail'),

    # Offers
    path('offers/', views.OfferListCreateAPIView.as_view(), name='offers'),
    path('offers/active/', views.ActiveOffersAPIView.as_view(), name='offers-active'),

    # Chat & rooms
    path('chat/', views.ChatAPIView.as_view(), name='chat'),
    path('chat/restaurant/<int:restaurant_id>/', views.RestaurantChatAPIView.as_view(), name='restaurant-chat'),
    path('rooms/', views.RoomListCreateAPIView.as_view(), name='rooms'),
    path('rooms/<int:room_id>/messages/', views.ChatByRoomAPIView.as_view(), name='room-messages'),

    # ============ ADMIN ENDPOINTS ============
    path('admin/restaurants/', views_admin_owner.AdminRestaurantListAPIView.as_view(), name='admin-restaurants'),
    path('admin/restaurants/<int:restaurant_id>/verify/', views_admin_owner.AdminRestaurantListAPIView.as_view(), name='admin-verify-restaurant'),
    path('admin/menu/', views_admin_owner.AdminMenuManagementAPIView.as_view(), name='admin-menu'),
    path('admin/orders/', views_admin_owner.AdminOrderManagementAPIView.as_view(), name='admin-orders'),
    path('admin/complaints/', views_admin_owner.AdminComplaintAPIView.as_view(), name='admin-complaints'),
    path('admin/complaints/<int:complaint_id>/', views_admin_owner.AdminComplaintAPIView.as_view(), name='admin-complaint-detail'),
    path('admin/reviews/', views_admin_owner.AdminReviewManagementAPIView.as_view(), name='admin-reviews'),

    # ============ RESTAURANT OWNER ENDPOINTS ============
    path('owner/restaurants/', views_admin_owner.OwnerRestaurantAPIView.as_view(), name='owner-restaurants'),
    path('owner/<int:restaurant_id>/', views_admin_owner.OwnerRestaurantDetailAPIView.as_view(), name='owner-restaurant-detail'),
    path('owner/<int:restaurant_id>/menu/', views_admin_owner.OwnerMenuItemCRUDAPIView.as_view(), name='owner-menu'),
    path('owner/<int:restaurant_id>/menu/<int:item_id>/', views_admin_owner.OwnerMenuItemCRUDAPIView.as_view(), name='owner-menu-item'),
    path('owner/<int:restaurant_id>/offers/', views_admin_owner.OwnerOfferManagementAPIView.as_view(), name='owner-offers'),
    path('owner/<int:restaurant_id>/offers/<int:offer_id>/', views_admin_owner.OwnerOfferManagementAPIView.as_view(), name='owner-offer-detail'),
    path('owner/<int:restaurant_id>/orders/', views_admin_owner.OwnerOrderTrackingAPIView.as_view(), name='owner-orders'),
    path('owner/<int:restaurant_id>/orders/<int:order_id>/', views_admin_owner.OwnerOrderTrackingAPIView.as_view(), name='owner-order-detail'),
    path('owner/<int:restaurant_id>/messages/', views_admin_owner.OwnerCustomerMessagesAPIView.as_view(), name='owner-messages'),
    path('owner/register/', views_admin_owner.OwnerRegisterAPIView.as_view(), name='owner-register'),
]
