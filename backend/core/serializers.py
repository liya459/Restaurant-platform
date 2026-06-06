from rest_framework import serializers
from django.utils import timezone
import datetime
from . import models


class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    password_confirm = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = models.CustomUser
        fields = ['username', 'email', 'phone', 'password', 'password_confirm', 'first_name', 'last_name']

    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError({'password_confirm': 'Passwords do not match'})
        return data

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        user = models.CustomUser.objects.create_user(**validated_data, password=password)
        return user


class UserSerializer(serializers.ModelSerializer):
    profile_image = serializers.SerializerMethodField()

    class Meta:
        model = models.CustomUser
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'phone', 'profile_image']

    def get_profile_image(self, obj):
        request = self.context.get('request')
        if not obj.profile_image:
            return ''
        try:
            url = obj.profile_image.url
        except Exception:
            return ''
        if request is None:
            return url
        return request.build_absolute_uri(url)


class RestaurantSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)

    class Meta:
        model = models.Restaurant
        fields = ['id', 'name', 'lat', 'lon', 'verified', 'owner_id', 'owner']


class MenuItemSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()
    liked = serializers.SerializerMethodField()
    portion_choices = serializers.SerializerMethodField()

    class Meta:
        model = models.MenuItem
        fields = ['id', 'restaurant', 'name', 'price', 'description', 'image', 'likes_count', 'popularity_count', 'is_special', 'portion_type', 'liked', 'portion_choices']

    def get_image(self, obj):
        request = self.context.get('request')
        if not obj.image:
            return ''
        try:
            url = obj.image.url
        except Exception:
            return ''
        if request is None:
            return url
        return request.build_absolute_uri(url)

    def get_liked(self, obj):
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        if not user or not user.is_authenticated:
            return False
        return models.MenuItemLike.objects.filter(menu_item=obj, user=user).exists()

    def get_portion_choices(self, obj):
        # return list of available portion choice keys for frontend
        return [choice[0] for choice in obj.PORTION_CHOICES]


class MenuItemCreateSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = models.MenuItem
        fields = ['restaurant', 'name', 'price', 'description', 'image', 'is_special', 'portion_type']
        read_only_fields = ['id']


class OfferCreateSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False, allow_null=True)

    def _default_valid_to():
        now = timezone.now()
        # End of current year, timezone-aware
        return timezone.datetime(now.year, 12, 31, 23, 59, 59, tzinfo=timezone.get_current_timezone())

    valid_from = serializers.DateTimeField(required=False, default=timezone.now)
    valid_to = serializers.DateTimeField(required=False, default=_default_valid_to)

    class Meta:
        model = models.Offer
        fields = ['restaurant', 'title', 'description', 'image', 'valid_from', 'valid_to']
        read_only_fields = ['id']


class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Review
        fields = ['id', 'menu_item', 'user_id', 'rating', 'comment', 'portion']


class MenuItemLikeSerializer(serializers.ModelSerializer):
    username = serializers.SerializerMethodField()

    class Meta:
        model = models.MenuItemLike
        fields = ['id', 'menu_item', 'user', 'username', 'created_at']

    def get_username(self, obj):
        try:
            return obj.user.username
        except Exception:
            return ''


class OfferSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = models.Offer
        fields = ['id', 'restaurant', 'title', 'description', 'image', 'valid_from', 'valid_to']

    def get_image(self, obj):
        request = self.context.get('request')
        if not obj.image:
            return ''
        try:
            url = obj.image.url
        except Exception:
            return ''
        if request is None:
            return url
        return request.build_absolute_uri(url)


class OrderSerializer(serializers.ModelSerializer):
    items = serializers.SerializerMethodField()
    payment = serializers.SerializerMethodField()

    class Meta:
        model = models.Order
        fields = ['id', 'user_id', 'restaurant', 'total_price', 'items', 'status', 'created_at', 'delivery_address', 'notes', 'payment']

    def get_items(self, obj):
        # Prefer normalized OrderItem objects if present, otherwise return legacy JSON
        if hasattr(obj, 'order_items') and obj.order_items.exists():
            from .serializers import OrderItemSerializer as _OrderItemSerializer
            return _OrderItemSerializer(obj.order_items.all(), many=True).data
        return obj.items

    def get_payment(self, obj):
        if hasattr(obj, 'payment'):
            return PaymentSerializer(obj.payment).data
        return None


class OrderItemSerializer(serializers.ModelSerializer):
    menu_item = MenuItemSerializer(read_only=True)

    class Meta:
        model = models.OrderItem
        fields = ['id', 'menu_item', 'quantity', 'price_at_time', 'portion_selected']


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Payment
        fields = ['order', 'method', 'amount', 'status', 'transaction_id']


class FoodRecommendationSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.FoodRecommendation
        fields = ['id', 'menu_item', 'reason']


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.ChatMessage
        fields = ['id', 'room', 'restaurant', 'sender_id', 'receiver_id', 'message', 'timestamp']


class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Room
        fields = ['id', 'name', 'created_at']


class ComplaintSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Complaint
        fields = ['id', 'order', 'user_id', 'title', 'description', 'status', 'created_at', 'updated_at']