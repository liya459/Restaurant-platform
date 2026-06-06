from rest_framework.views import APIView
import logging
from django.views.decorators.cache import cache_page
from django.utils.decorators import method_decorator
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status, permissions
from . import models, serializers
from django.shortcuts import get_object_or_404
from django.utils import timezone
from . import utils
from .permissions import IsRestaurantOwner
from django.db import transaction
from django.db.models import F, Q
from decimal import Decimal


class RegisterAPIView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = serializers.UserRegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response({'id': user.id, 'username': user.username, 'email': user.email}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserProfileAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request):
        logger = logging.getLogger(__name__)
        auth_header = request.META.get('HTTP_AUTHORIZATION')
        logger.debug(f"[DEBUG] UserProfileAPIView.get - Authorization header: {auth_header}")
        print(f"[DEBUG] UserProfileAPIView.get - Authorization header: {auth_header}")
        user = request.user
        orders = models.Order.objects.filter(user_id=user.id).order_by('-created_at')
        
        status_filter = request.query_params.get('status')
        if status_filter:
            orders = orders.filter(status=status_filter)
        

        from_date = request.query_params.get('from_date')
        to_date = request.query_params.get('to_date')
        if from_date:
            orders = orders.filter(created_at__gte=from_date)
        if to_date:
            orders = orders.filter(created_at__lte=to_date)
        

        search = request.query_params.get('search')
        if search:
            orders = orders.filter(
                Q(id__icontains=search) | Q(restaurant__name__icontains=search)
            )
        
        serializer = serializers.UserSerializer(user, context={'request': request})
        return Response({
            'user': serializer.data,
            'orders': serializers.OrderSerializer(orders, many=True, context={'request': request}).data,
        })

    def put(self, request):
        user = request.user
        data = request.data
        

        if 'email' in data:
            user.email = data['email']
        if 'phone' in data:
            user.phone = data['phone']
        if 'first_name' in data:
            user.first_name = data['first_name']
        if 'last_name' in data:
            user.last_name = data['last_name']
        if 'profile_image' in request.FILES:
            user.profile_image = request.FILES.get('profile_image')
        elif 'profile_image' in data:
            pass
        
        user.save()
        serializer = serializers.UserSerializer(user, context={'request': request})
        return Response(serializer.data)


class CancelOrderAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, order_id):
        order = get_object_or_404(models.Order, id=order_id, user_id=request.user.id)
        
        if order.status not in ['pending', 'confirmed']:
            return Response(
                {'detail': f'Cannot cancel order with status {order.status}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        order.status = 'cancelled'
        order.save()
        return Response(serializers.OrderSerializer(order, context={'request': request}).data)


@method_decorator(cache_page(30), name='dispatch')
class RestaurantListAPIView(APIView):
    """If lat & lon params provided, return nearby restaurants sorted by distance.

    Responses from this endpoint are cached for 30 seconds to reduce repeated
    requests (helps avoid triggering throttling during rapid client retries).
    """

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        lat = request.query_params.get('lat')
        lon = request.query_params.get('lon')
        radius_km = float(request.query_params.get('radius_km', 5))
        qs = models.Restaurant.objects.all()
        if lat and lon:
            lat_f = float(lat)
            lon_f = float(lon)
            nearby = []
            for r in qs:
                d = utils.haversine_distance(lat_f, lon_f, r.lat, r.lon)
                if d <= radius_km:
                    data = serializers.RestaurantSerializer(r, context={'request': request}).data
                    data['distance_km'] = round(d, 3)
                    nearby.append(data)
            nearby.sort(key=lambda x: x['distance_km'])
            return Response(nearby)
        serializer = serializers.RestaurantSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)


class RestaurantVerifyAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, restaurant_id):
        r = get_object_or_404(models.Restaurant, id=restaurant_id)
        r.verified = True
        r.save()
        return Response({'detail': 'restaurant verified'})


class RestaurantDetailAPIView(APIView):
    """Get restaurant details by ID"""
    permission_classes = [permissions.AllowAny]

    def get(self, request, restaurant_id):
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        serializer = serializers.RestaurantSerializer(restaurant, context={'request': request})
        return Response(serializer.data)


class MenuListAPIView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, restaurant_id):
        qs = models.MenuItem.objects.filter(restaurant_id=restaurant_id)
        serializer = serializers.MenuItemSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)


class MenuItemCreateAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = serializers.MenuItemCreateSerializer(data=request.data)
        if serializer.is_valid():
            rest = get_object_or_404(models.Restaurant, id=serializer.validated_data['restaurant'].id)
            if rest.owner_id and rest.owner_id != request.user.id and not request.user.is_staff:
                return Response({'detail': 'Not owner of the restaurant'}, status=status.HTTP_403_FORBIDDEN)
            item = serializer.save()
            return Response(serializers.MenuItemSerializer(item, context={'request': request}).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class MenuItemDetailAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_object(self, pk):
        return get_object_or_404(models.MenuItem, id=pk)

    def get(self, request, pk):
        item = self.get_object(pk)
        return Response(serializers.MenuItemSerializer(item, context={'request': request}).data)

    def put(self, request, pk):
        item = self.get_object(pk)
        if not (request.user.is_staff or (item.restaurant and item.restaurant.owner_id == request.user.id)):
            return Response({'detail': 'Not allowed'}, status=status.HTTP_403_FORBIDDEN)
        serializer = serializers.MenuItemCreateSerializer(item, data=request.data, partial=True)
        if serializer.is_valid():
            item = serializer.save()
            return Response(serializers.MenuItemSerializer(item, context={'request': request}).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        item = self.get_object(pk)
        if not (request.user.is_staff or (item.restaurant and item.restaurant.owner_id == request.user.id)):
            return Response({'detail': 'Not allowed'}, status=status.HTTP_403_FORBIDDEN)
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class LikeAPIView(APIView):
    """Toggle like for an authenticated user on a menu item."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, menu_item_id):
        item = get_object_or_404(models.MenuItem, id=menu_item_id)
        user = request.user
        liked = models.MenuItemLike.objects.filter(menu_item=item, user=user).first()
        if liked:
            # remove like
            liked.delete()
            models.MenuItem.objects.filter(id=item.id).update(likes_count=F('likes_count') - 1)
            item.refresh_from_db()
            utils.update_recommendations_from_menuitem(item)
            return Response({'liked': False, 'likes_count': item.likes_count})
        else:
            # add like
            try:
                models.MenuItemLike.objects.create(menu_item=item, user=user)
            except Exception:
                # possible race/unique constraint, ignore
                pass
            models.MenuItem.objects.filter(id=item.id).update(likes_count=F('likes_count') + 1, popularity_count=F('popularity_count') + 1)
            item.refresh_from_db()
            utils.update_recommendations_from_menuitem(item)
            return Response({'liked': True, 'likes_count': item.likes_count})


class MenuItemLikesAPIView(APIView):
    """List users who liked a menu item. Owner or admin only."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, menu_item_id):
        item = get_object_or_404(models.MenuItem, id=menu_item_id)
        # only restaurant owner or staff can view the list
        if not (request.user.is_staff or (item.restaurant and item.restaurant.owner_id == request.user.id)):
            return Response({'detail': 'Not allowed'}, status=status.HTTP_403_FORBIDDEN)
        qs = models.MenuItemLike.objects.filter(menu_item=item).select_related('user')
        serializer = serializers.MenuItemLikeSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)


class FoodRecommendationAPIView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        qs = models.FoodRecommendation.objects.select_related('menu_item').all()
        data = []
        for fr in qs:
            data.append({'menu_item': serializers.MenuItemSerializer(fr.menu_item, context={'request': request}).data, 'reason': fr.reason})
        return Response(data)


class PaymentRecommendationAPIView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        total = request.query_params.get('total', 0)
        method = utils.payment_recommendation_rule(total)
        return Response({'recommended_method': method, 'total': total})


class PaymentCreateAPIView(APIView):
    """
    Create a payment order.
    POST data:
        - order_id: internal Order ID
        - method: 'upi', 'card', 'cash', or 'razorpay'
        - amount: amount in rupees
    Response: Payment details including Razorpay order_id if applicable
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        data = request.data
        order_id = data.get('order_id')
        method = data.get('method', 'mock')
        amount = data.get('amount')
        if not order_id or amount is None:
            return Response({'detail': 'order_id and amount required'}, status=status.HTTP_400_BAD_REQUEST)
        order = get_object_or_404(models.Order, id=order_id)
        

        razorpay_order_id = None
        if method == 'razorpay':
            amount_paise = int(float(amount) * 100)  
            razorpay_order = utils.create_razorpay_order(amount_paise, order_id)
            if razorpay_order:
                razorpay_order_id = razorpay_order.get('id')
                payment_status = 'pending' 
            else:
                return Response({'detail': 'Razorpay configuration missing'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        else:
            payment_status = 'paid'
        
        payment = models.Payment.objects.create(
            order=order,
            method=method,
            amount=amount,
            status=payment_status,
            transaction_id=razorpay_order_id or f'mock_txn_{order_id}'
        )
        
        if method != 'razorpay':
            order.status = 'confirmed'
            order.save()
        
        response_data = serializers.PaymentSerializer(payment).data
        
        if razorpay_order_id:
            response_data['razorpay_order_id'] = razorpay_order_id
            response_data['razorpay_key_id'] = os.environ.get('RAZORPAY_KEY_ID', '')
        
        return Response(response_data)


class PaymentVerifyAPIView(APIView):
    """
    Verify and confirm a Razorpay payment.
    POST data:
        - order_id: internal Order ID
        - razorpay_payment_id: Razorpay payment ID from frontend
        - razorpay_order_id: Razorpay order ID
        - razorpay_signature: signature from Razorpay
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        data = request.data
        order_id = data.get('order_id')
        razorpay_payment_id = data.get('razorpay_payment_id')
        razorpay_order_id = data.get('razorpay_order_id')
        razorpay_signature = data.get('razorpay_signature')
        
        if not all([order_id, razorpay_payment_id, razorpay_order_id, razorpay_signature]):
            return Response({'detail': 'Missing payment verification fields'}, status=status.HTTP_400_BAD_REQUEST)
        
        is_valid = utils.verify_razorpay_payment(razorpay_payment_id, razorpay_order_id, razorpay_signature)
        if not is_valid:
            return Response({'detail': 'Payment verification failed'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            order = get_object_or_404(models.Order, id=order_id)
            payment = get_object_or_404(models.Payment, order=order, transaction_id=razorpay_order_id)
            payment.status = 'paid'
            payment.transaction_id = razorpay_payment_id
            payment.save()
            order.status = 'confirmed'
            order.save()
            return Response({'detail': 'Payment verified and confirmed', 'payment': serializers.PaymentSerializer(payment).data})
        except Exception as e:
            return Response({'detail': f'Error confirming payment: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class OrderListCreateAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.is_staff:
            qs = models.Order.objects.all()
        else:
            qs = models.Order.objects.filter(user_id=request.user.id)
        serializer = serializers.OrderSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

    @transaction.atomic
    def post(self, request):
        data = request.data
        user = request.user
        restaurant_id = data.get('restaurant')
        items = data.get('items', [])
        if not restaurant_id or not items:
            return Response({'detail': 'restaurant and items required'}, status=status.HTTP_400_BAD_REQUEST)

        total = Decimal('0')
        validated_items = []
        for it in items:
            menu_item_id = it.get('menu_item_id')
            menu_item = get_object_or_404(models.MenuItem, id=menu_item_id)
            try:
                qty = int(it.get('qty', 1))
                if qty <= 0:
                    return Response({'detail': f'Invalid quantity for item {menu_item_id}'}, status=status.HTTP_400_BAD_REQUEST)
            except (TypeError, ValueError):
                return Response({'detail': 'Quantity must be a positive integer'}, status=status.HTTP_400_BAD_REQUEST)

            if menu_item.restaurant_id != int(restaurant_id):
                return Response({'detail': f'Menu item {menu_item_id} does not belong to restaurant {restaurant_id}'}, status=status.HTTP_400_BAD_REQUEST)

            base_price = Decimal(str(menu_item.price))
            portion = (it.get('portion') or 'full')
            # determine multiplier
            multipliers = {
                'quarter': Decimal('0.25'),
                'half': Decimal('0.5'),
                'full': Decimal('1'),
            }
            multiplier = multipliers.get(portion, Decimal('1'))
            adjusted_price = (base_price * multiplier).quantize(Decimal('0.01'))
            subtotal = adjusted_price * Decimal(qty)
            total += subtotal
            validated_items.append({'menu_item_id': menu_item_id, 'qty': qty, 'price': str(adjusted_price), 'portion': portion})


        now = timezone.now()
        offers = models.Offer.objects.filter(restaurant_id=restaurant_id, valid_from__lte=now, valid_to__gte=now)
        if offers.exists():
            discount = Decimal('0.10')
            total = (total * (Decimal('1') - discount)).quantize(Decimal('0.01'))

        order = models.Order.objects.create(
            user_id=user.id,
            user_ref=user,
            restaurant_id=restaurant_id,
            total_price=total,
            items=validated_items,
            delivery_address=data.get('delivery_address') or data.get('address') or '',
            notes=data.get('notes', ''),
        )


        for vi in validated_items:
            menu_item = get_object_or_404(models.MenuItem, id=vi['menu_item_id'])
            portion = vi.get('portion') or 'full'
            if portion not in [p[0] for p in menu_item.PORTION_CHOICES]:
                portion = 'full'
            models.OrderItem.objects.create(
                order=order,
                menu_item=menu_item,
                quantity=vi['qty'],
                price_at_time=Decimal(str(vi['price'])),
                portion_selected=portion,
            )

        return Response(serializers.OrderSerializer(order, context={'request': request}).data, status=status.HTTP_201_CREATED)


class OfferListCreateAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request):
        qs = models.Offer.objects.all()
        serializer = serializers.OfferSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        serializer = serializers.OfferCreateSerializer(data=request.data)
        if serializer.is_valid():
            rest = get_object_or_404(models.Restaurant, id=serializer.validated_data['restaurant'].id)
            if rest.owner_id and rest.owner_id != request.user.id and not request.user.is_staff:
                return Response({'detail': 'Not owner of the restaurant'}, status=status.HTTP_403_FORBIDDEN)
            offer = serializer.save()
            return Response(serializers.OfferSerializer(offer, context={'request': request}).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class OrderDetailAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, order_id):
        order = get_object_or_404(models.Order, id=order_id)
        if not request.user.is_staff and order.user_id != request.user.id:
            return Response({'detail': 'Not authorized to view this order'}, status=status.HTTP_403_FORBIDDEN)
        serializer = serializers.OrderSerializer(order, context={'request': request})
        return Response(serializer.data)


class ActiveOffersAPIView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        now = timezone.now()
        qs = models.Offer.objects.filter(valid_from__lte=now, valid_to__gte=now)
        serializer = serializers.OfferSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)


class RoomListCreateAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = models.Room.objects.all()
        serializer = serializers.RoomSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        serializer = serializers.RoomSerializer(data=request.data)
        if serializer.is_valid():
            room = serializer.save()
            return Response(serializers.RoomSerializer(room).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ChatByRoomAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, room_id):
        room = get_object_or_404(models.Room, id=room_id)
        qs = room.messages.order_by('timestamp')[:200]
        serializer = serializers.ChatMessageSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request, room_id):
        room = get_object_or_404(models.Room, id=room_id)
        data = request.data.copy()
        data['room'] = room.id
        data['sender_id'] = request.user.id
        serializer = serializers.ChatMessageSerializer(data=data)
        if serializer.is_valid():
            msg = serializer.save()
            return Response(serializers.ChatMessageSerializer(msg).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ChatAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = models.ChatMessage.objects.order_by('-timestamp')[:50]
        serializer = serializers.ChatMessageSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        serializer = serializers.ChatMessageSerializer(data=request.data)
        if serializer.is_valid():
            msg = serializer.save()
            return Response(serializers.ChatMessageSerializer(msg).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RestaurantChatAPIView(APIView):
    """Chat endpoint for users to send messages to a specific restaurant"""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, restaurant_id):
        """Get all messages for this restaurant"""
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        messages = models.ChatMessage.objects.filter(
            restaurant_id=restaurant_id
        ).order_by('timestamp')
        serializer = serializers.ChatMessageSerializer(messages, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request, restaurant_id):
        """Send a message to this restaurant"""
        restaurant = get_object_or_404(models.Restaurant, id=restaurant_id)
        data = request.data.copy()
        data['restaurant'] = restaurant.id
        data['sender_id'] = request.user.id
        data['receiver_id'] = restaurant.owner_id  
        
        serializer = serializers.ChatMessageSerializer(data=data)
        if serializer.is_valid():
            msg = serializer.save()
            return Response(serializers.ChatMessageSerializer(msg).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

