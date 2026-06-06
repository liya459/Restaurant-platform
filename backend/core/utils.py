import math
from django.utils import timezone
import os


def haversine_distance(lat1, lon1, lat2, lon2):
    # returns distance in kilometers
    R = 6371  # Earth radius in km
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi/2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda/2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


def payment_recommendation_rule(total_amount):
    # returns recommended method
    try:
        total = float(total_amount)
    except Exception:
        return 'cash'
    if total < 300:
        return 'cash'
    if 300 <= total <= 1000:
        return 'upi'
    return 'card'


def create_razorpay_order(amount, order_id):
    """
    Create a Razorpay order for payment.
    Args:
        amount (int): Amount in paise (100 paise = 1 rupee)
        order_id (int): Internal order ID
    Returns:
        dict with razorpay order details or None if API key not configured
    """
    try:
        import razorpay
    except ImportError:
        return None
    
    razorpay_key = os.environ.get('RAZORPAY_KEY_ID')
    razorpay_secret = os.environ.get('RAZORPAY_KEY_SECRET')
    
    if not razorpay_key or not razorpay_secret:
        # Fallback to mock if keys not configured (for development)
        return {
            'id': f'order_{order_id}_mock',
            'amount': amount,
            'currency': 'INR',
            'status': 'created',
        }
    
    client = razorpay.Client(auth=(razorpay_key, razorpay_secret))
    razorpay_order = client.order.create(
        {
            'amount': amount,  # amount in paise
            'currency': 'INR',
            'receipt': f'order_{order_id}',
            'payment_capture': 1,  # auto capture on success
        }
    )
    return razorpay_order


def verify_razorpay_payment(payment_id, order_id, signature):
    """
    Verify Razorpay payment signature.
    Args:
        payment_id (str): Razorpay payment ID
        order_id (str): Razorpay order ID
        signature (str): Payment signature from Razorpay
    Returns:
        bool: True if signature is valid
    """
    try:
        import razorpay
    except ImportError:
        return False
    
    razorpay_secret = os.environ.get('RAZORPAY_KEY_SECRET')
    if not razorpay_secret:
        return False
    
    client = razorpay.Client(auth=(os.environ.get('RAZORPAY_KEY_ID'), razorpay_secret))
    try:
        client.utility.verify_payment_signature({
            'razorpay_order_id': order_id,
            'razorpay_payment_id': payment_id,
            'razorpay_signature': signature,
        })
        return True
    except Exception:
        return False


def update_recommendations_from_menuitem(menu_item):
    """
    Simplified recommendation logic: create/update a FoodRecommendation
    for a menu item if likes or popularity exceed thresholds.
    """
    from .models import FoodRecommendation

    # thresholds (example): likes>10 or popularity>20
    if menu_item.likes_count >= 10 or menu_item.popularity_count >= 20:
        fr, _ = FoodRecommendation.objects.get_or_create(menu_item=menu_item)
        fr.reason = 'Popular item (likes/popularity)'
        fr.save()
    else:
        # remove recommendation if exists and below threshold
        FoodRecommendation.objects.filter(menu_item=menu_item).delete()


def recommend_by_reviews_portion():
    """Return list of menu_item ids preferred by portion in reviews (naive)."""
    from .models import Review
    from collections import Counter

    portions = Counter()
    for r in Review.objects.exclude(portion=''):
        portions[r.portion.lower()] += 1
    # This is a placeholder; in real system we'd map portions to items
    return portions.most_common()
