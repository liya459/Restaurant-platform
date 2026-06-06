from django.contrib import admin
from . import models


class MenuItemInline(admin.TabularInline):
    model = models.MenuItem
    extra = 0
    fields = ('name', 'price', 'is_special')

@admin.register(models.CustomUser)
class CustomUserAdmin(admin.ModelAdmin):
    list_display = ('id', 'username', 'email', 'phone', 'is_staff')

@admin.register(models.Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'verified', 'owner', 'created_at')
    search_fields = ('name', 'owner__username')
    list_filter = ('verified', 'created_at', 'owner')
    actions = ['mark_as_verified']
    inlines = [MenuItemInline]
    
    def mark_as_verified(self, request, queryset):
        queryset.update(verified=True)
    mark_as_verified.short_description = "Mark selected restaurants as verified"

@admin.register(models.MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'restaurant', 'price', 'likes_count', 'is_special')

@admin.register(models.Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('id', 'menu_item', 'user_id', 'rating')

@admin.register(models.Offer)
class OfferAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'restaurant', 'valid_from', 'valid_to')

@admin.register(models.Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'user_id', 'restaurant', 'total_price', 'status')

@admin.register(models.Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('id', 'order', 'method', 'amount', 'status')

@admin.register(models.FoodRecommendation)
class FoodRecommendationAdmin(admin.ModelAdmin):
    list_display = ('id', 'menu_item', 'reason')

@admin.register(models.Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'created_at')

@admin.register(models.ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ('id', 'room', 'sender_id', 'receiver_id', 'timestamp')

@admin.register(models.Complaint)
class ComplaintAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'user_id', 'status', 'created_at')
    search_fields = ('title', 'description')
    list_filter = ('status', 'created_at')
    actions = ['mark_as_resolved']
    
    def mark_as_resolved(self, request, queryset):
        queryset.update(status='resolved')
    mark_as_resolved.short_description = "Mark selected complaints as resolved"
