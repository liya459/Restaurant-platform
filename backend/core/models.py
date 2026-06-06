from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class CustomUser(AbstractUser):
    phone = models.CharField(max_length=20, blank=True, null=True)
    profile_image = models.ImageField(upload_to='profile_images/', blank=True, null=True, help_text="User profile image file")

    def __str__(self):
        return f"{self.username} ({self.email})"


class Restaurant(models.Model):
    name = models.CharField(max_length=255)
    lat = models.FloatField()
    lon = models.FloatField()
    verified = models.BooleanField(default=False)
    owner = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, blank=True, related_name='restaurants')
    gst_number = models.CharField(max_length=50, blank=True)
    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return self.name


class MenuItem(models.Model):
    PORTION_CHOICES = [
        ('quarter', 'Quarter'),
        ('half', 'Half'),
        ('full', 'Full'),
    ]
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='menu_items')
    name = models.CharField(max_length=255)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to='menu_images/', blank=True, null=True)
    likes_count = models.PositiveIntegerField(default=0)
    popularity_count = models.PositiveIntegerField(default=0)
    is_special = models.BooleanField(default=False)
    portion_type = models.CharField(max_length=20, choices=PORTION_CHOICES, default='full', help_text="Available portion sizes")

    def __str__(self):
        return self.name


class MenuItemLike(models.Model):
    """Track which user liked which menu item to allow toggling and listing."""
    menu_item = models.ForeignKey(MenuItem, on_delete=models.CASCADE, related_name='likes')
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='menu_likes')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('menu_item', 'user')

    def __str__(self):
        return f"Like: {self.user_id} -> {self.menu_item_id}"


class Review(models.Model):
    menu_item = models.ForeignKey(MenuItem, on_delete=models.CASCADE, related_name='reviews')
    user_id = models.IntegerField()
    rating = models.PositiveSmallIntegerField()
    comment = models.TextField(blank=True)
    portion = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return f"Review {self.id} - {self.menu_item.name}"


class Offer(models.Model):
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='offers')
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to='offer_images/', blank=True, null=True, help_text="Offer banner image file")
    valid_from = models.DateTimeField()
    valid_to = models.DateTimeField()

    def __str__(self):
        return self.title


class Order(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('preparing', 'Preparing'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]
    user_id = models.IntegerField()
    # Temporary foreign key to migrate to; do not assume non-null until migration completes
    user_ref = models.ForeignKey('CustomUser', on_delete=models.CASCADE, null=True, blank=True, related_name='orders_ref')
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='orders')
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    items = models.JSONField(default=list)  # store list of {menu_item_id, qty}
    delivery_address = models.TextField(blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order {self.id} - {self.user_id}"


class OrderItem(models.Model):
    PORTION_CHOICES = [
        ('quarter', 'Quarter'),
        ('half', 'Half'),
        ('full', 'Full'),
    ]
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='order_items')
    menu_item = models.ForeignKey(MenuItem, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField()
    price_at_time = models.DecimalField(max_digits=10, decimal_places=2)
    portion_selected = models.CharField(max_length=20, choices=PORTION_CHOICES, default='full', help_text="Portion size selected for this item")

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('order', 'menu_item')

    def __str__(self):
        return f"{self.menu_item.name} x{self.quantity}"


class Payment(models.Model):
    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name='payment')
    method = models.CharField(max_length=50)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=50)
    transaction_id = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f"Payment for Order {self.order.id}"


class FoodRecommendation(models.Model):
    menu_item = models.ForeignKey(MenuItem, on_delete=models.CASCADE, related_name='recommendations')
    reason = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f"Recommendation for {self.menu_item.name}"


class Room(models.Model):
    name = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Room {self.name}"


class ChatMessage(models.Model):
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='messages', null=True, blank=True)
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='chat_messages', null=True, blank=True, help_text="Restaurant this message is about")
    sender_id = models.IntegerField()
    receiver_id = models.IntegerField(null=True, blank=True)
    message = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Chat {self.id} in room {self.room_id} from {self.sender_id} to {self.receiver_id}"


class Complaint(models.Model):
    STATUS_CHOICES = [
        ('open', 'Open'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
    ]
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='complaints', null=True, blank=True)
    user_id = models.IntegerField()
    title = models.CharField(max_length=255)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Complaint {self.id} - {self.title}"
