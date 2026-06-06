from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status, permissions
from . import models, serializers
from django.shortcuts import get_object_or_404
from django.db import transaction


# ============ ADMIN ENDPOINTS ============

class AdminRestaurantListAPIView(APIView):
    """Admin can view all restaurants and verify them"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        if not request.user.is_staff:
            return Response({'error': 'Admin access required'}, status=status.HTTP_403_FORBIDDEN)
        
        restaurants = models.Restaurant.objects.all()
        serializer = serializers.RestaurantSerializer(restaurants, many=True, context={'request': request})
        return Response(serializer.data)
    
    def patch(self, request, restaurant_id):
        """Admin verify restaurant"""
        if not request.user.is_staff:
            return Response({'error': 'Admin access required'}, status=status.HTTP_403_FORBIDDEN)
        
        # preserve files in multipart data
        data = request.data.copy()
        data['restaurant'] = restaurant_id

        serializer = serializers.OfferSerializer(data=data)

class AdminMenuManagementAPIView(APIView):
    """Admin can view and manage all menu items"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        if not request.user.is_staff:
            return Response({'error': 'Admin access required'}, status=status.HTTP_403_FORBIDDEN)
        
        restaurant_id = request.query_params.get('restaurant_id')
        if restaurant_id:
            items = models.MenuItem.objects.filter(restaurant_id=restaurant_id)
        else:
            items = models.MenuItem.objects.all()
        
        serializer = serializers.MenuItemSerializer(items, many=True, context={'request': request})
        return Response(serializer.data)


class AdminOrderManagementAPIView(APIView):
    """Admin can view and manage all orders"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        if not request.user.is_staff:
            return Response({'error': 'Admin access required'}, status=status.HTTP_403_FORBIDDEN)
        
        restaurant_id = request.query_params.get('restaurant_id')
        status_filter = request.query_params.get('status')
        
        orders = models.Order.objects.all()
        if restaurant_id:
            orders = orders.filter(restaurant_id=restaurant_id)
        if status_filter:
            orders = orders.filter(status=status_filter)
        
        serializer = serializers.OrderSerializer(orders, many=True, context={'request': request})
        return Response(serializer.data)


class AdminComplaintAPIView(APIView):
    """Admin can view and manage complaints"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        if not request.user.is_staff:
            return Response({'error': 'Admin access required'}, status=status.HTTP_403_FORBIDDEN)
        
        status_filter = request.query_params.get('status', 'open')
        complaints = models.Complaint.objects.filter(status=status_filter).order_by('-created_at')
        serializer = serializers.ComplaintSerializer(complaints, many=True, context={'request': request})
        return Response(serializer.data)
    
    def patch(self, request, complaint_id):
        """Admin update complaint status"""
        if not request.user.is_staff:
            return Response({'error': 'Admin access required'}, status=status.HTTP_403_FORBIDDEN)
        
        complaint = get_object_or_404(models.Complaint, id=complaint_id)
        complaint.status = request.data.get('status', complaint.status)
        complaint.save()
        return Response(serializers.ComplaintSerializer(complaint, context={'request': request}).data)


class AdminReviewManagementAPIView(APIView):
    """Admin can view and manage reviews"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        if not request.user.is_staff:
            return Response({'error': 'Admin access required'}, status=status.HTTP_403_FORBIDDEN)
        
        reviews = models.Review.objects.all()
        serializer = serializers.ReviewSerializer(reviews, many=True, context={'request': request})
        return Response(serializer.data)


# ============ RESTAURANT OWNER ENDPOINTS ============

class OwnerMenuItemCRUDAPIView(APIView):
    """Restaurant owner CRUD menu items"""
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]
    
    def get(self, request, restaurant_id=None):
        if restaurant_id:
            restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
            if restaurant.owner_id != request.user.id:
                return Response({'error': 'You can only access your own restaurant'}, status=status.HTTP_403_FORBIDDEN)
            
            items = restaurant.menu_items.all()
            serializer = serializers.MenuItemSerializer(items, many=True, context={'request': request})
            return Response(serializer.data)
        
        # Get all items for restaurants owned by this user
        restaurants = models.Restaurant.objects.filter(owner=request.user)
        items = models.MenuItem.objects.filter(restaurant__in=restaurants)
        serializer = serializers.MenuItemSerializer(items, many=True, context={'request': request})
        return Response(serializer.data)
    
    def post(self, request, restaurant_id):
        """Create menu item"""
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        if restaurant.owner_id != request.user.id:
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        # copy request.data so uploaded files are preserved
        data = request.data.copy()
        data['restaurant'] = restaurant_id

        serializer = serializers.MenuItemCreateSerializer(data=data)
        if serializer.is_valid():
            item = serializer.save()
            return Response(serializers.MenuItemSerializer(item, context={'request': request}).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def put(self, request, restaurant_id, item_id):
        """Update menu item"""
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        if restaurant.owner_id != request.user.id:
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        
        item = get_object_or_404(models.MenuItem, id=item_id, restaurant=restaurant)
        # copy request.data so uploaded files are preserved
        data = request.data.copy()
        serializer = serializers.MenuItemCreateSerializer(item, data=data, partial=True)
        if serializer.is_valid():
            item = serializer.save()
            return Response(serializers.MenuItemSerializer(item, context={'request': request}).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request, restaurant_id, item_id):
        """Delete menu item"""
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        if restaurant.owner_id != request.user.id:
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        
        item = get_object_or_404(models.MenuItem, id=item_id, restaurant=restaurant)
        item.delete()
        return Response({'message': 'Menu item deleted'}, status=status.HTTP_204_NO_CONTENT)


class OwnerOfferManagementAPIView(APIView):
    """Restaurant owner manage offers"""
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]
    
    def get(self, request, restaurant_id):
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        if restaurant.owner_id != request.user.id:
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        
        offers = restaurant.offers.all()
        serializer = serializers.OfferSerializer(offers, many=True, context={'request': request})
        return Response(serializer.data)
    
    def post(self, request, restaurant_id):
        """Create offer"""
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        if restaurant.owner_id != request.user.id:
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        # copy request.data so uploaded files are preserved
        data = request.data.copy()
        data['restaurant'] = restaurant_id

        # use OfferCreateSerializer for writes (supports ImageField)
        serializer = serializers.OfferCreateSerializer(data=data)
        if serializer.is_valid():
            offer = serializer.save()
            return Response(serializers.OfferSerializer(offer, context={'request': request}).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def put(self, request, restaurant_id, offer_id):
        """Update offer"""
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        if restaurant.owner_id != request.user.id:
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        
        offer = get_object_or_404(models.Offer, id=offer_id, restaurant=restaurant)
        # Use request.data directly (copy to allow mutation) so uploaded files are preserved
        data = request.data.copy()
        serializer = serializers.OfferCreateSerializer(offer, data=data, partial=True)
        if serializer.is_valid():
            offer = serializer.save()
            return Response(serializers.OfferSerializer(offer, context={'request': request}).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request, restaurant_id, offer_id):
        """Delete offer"""
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        if restaurant.owner_id != request.user.id:
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        
        offer = get_object_or_404(models.Offer, id=offer_id, restaurant=restaurant)
        offer.delete()
        return Response({'message': 'Offer deleted'}, status=status.HTTP_204_NO_CONTENT)


class OwnerOrderTrackingAPIView(APIView):
    """Restaurant owner track and update orders"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, restaurant_id):
        """Get all orders for this restaurant"""
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        if restaurant.owner_id != request.user.id:
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        
        status_filter = request.query_params.get('status')
        orders = restaurant.orders.all()
        if status_filter:
            orders = orders.filter(status=status_filter)
        
        serializer = serializers.OrderSerializer(orders, many=True, context={'request': request})
        return Response(serializer.data)
    
    def patch(self, request, restaurant_id, order_id):
        """Update order status"""
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        if restaurant.owner_id != request.user.id:
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        
        order = get_object_or_404(models.Order, id=order_id, restaurant=restaurant)
        order.status = request.data.get('status', order.status)
        order.save()
        return Response(serializers.OrderSerializer(order, context={'request': request}).data)


class OwnerCustomerMessagesAPIView(APIView):
    """Restaurant owner view customer messages"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, restaurant_id):
        """Get all messages for this restaurant"""
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        if restaurant.owner_id != request.user.id:
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        
        # Get all messages where receiver is the restaurant owner
        messages = models.ChatMessage.objects.filter(
            receiver_id=request.user.id
        ).order_by('-timestamp')
        
        serializer = serializers.ChatMessageSerializer(messages, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request, restaurant_id):
        """Owner sends a message to a customer. Expects `message` and `receiver_id` in POST data."""
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        if restaurant.owner_id != request.user.id and not request.user.is_staff:
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)

        data = request.data.copy()
        data['restaurant'] = restaurant.id
        data['sender_id'] = request.user.id

        # Accept receiver_id or user_id as incoming field
        receiver = data.get('receiver_id') or data.get('user_id') or data.get('receiver')
        if not receiver:
            return Response({'detail': 'receiver_id required'}, status=status.HTTP_400_BAD_REQUEST)
        data['receiver_id'] = int(receiver)

        serializer = serializers.ChatMessageSerializer(data=data)
        if serializer.is_valid():
            msg = serializer.save()
            return Response(serializers.ChatMessageSerializer(msg).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class OwnerRestaurantAPIView(APIView):
    """Get owner's owned restaurants"""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # Get all restaurants owned by the current user
        restaurants = models.Restaurant.objects.filter(owner=request.user)
        serializer = serializers.RestaurantSerializer(restaurants, many=True, context={'request': request})
        return Response(serializer.data)


class OwnerRestaurantDetailAPIView(APIView):
    """Get specific restaurant details and verify ownership"""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, restaurant_id):
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        
        # Check if user is the owner
        if restaurant.owner_id != request.user.id and not request.user.is_staff:
            return Response({'detail': 'Not owner of this restaurant'}, status=status.HTTP_403_FORBIDDEN)
        
        serializer = serializers.RestaurantSerializer(restaurant, context={'request': request})
        return Response(serializer.data)


class OwnerRegisterAPIView(APIView):
    """Register a restaurant owner and create a pending Restaurant entry"""
    permission_classes = [permissions.AllowAny]

    @transaction.atomic
    def post(self, request):
        data = request.data
        # Expected fields: username, email, phone, password, password_confirm, first_name, last_name,
        # restaurant_name, gst_number, lat, lon
        user_serializer = serializers.UserRegisterSerializer(data={
            'username': data.get('username') or data.get('email'),
            'email': data.get('email'),
            'phone': data.get('phone'),
            'password': data.get('password'),
            'password_confirm': data.get('password_confirm'),
            'first_name': data.get('first_name'),
            'last_name': data.get('last_name'),
        })

        if not user_serializer.is_valid():
            return Response(user_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user = user_serializer.save()

        # Create Restaurant with verified=False and link owner
        rest = models.Restaurant.objects.create(
            name=data.get('restaurant_name', 'Unnamed Restaurant'),
            gst_number=data.get('gst_number', ''),
            lat=float(data.get('lat') or 0),
            lon=float(data.get('lon') or 0),
            owner=user,
            verified=False,
        )

        return Response({'user': serializers.UserSerializer(user, context={'request': request}).data, 'restaurant': serializers.RestaurantSerializer(rest, context={'request': request}).data}, status=status.HTTP_201_CREATED)
