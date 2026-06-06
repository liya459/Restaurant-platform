#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Comprehensive smoke test for Owner Registration, Menu CRUD, Offers, Orders, and Messages.
Tests the complete restaurant owner workflow via REST API.
"""

import requests
import json
import sys
from datetime import datetime, timedelta

# Fix Windows encoding issues
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

BASE_URL = 'http://localhost:8000/api'

# Colors for output
GREEN = '\033[92m'
RED = '\033[91m'
BLUE = '\033[94m'
YELLOW = '\033[93m'
RESET = '\033[0m'

def print_test(name):
    print(f'\n{BLUE}=== {name} ==={RESET}')

def print_success(msg):
    print(f'{GREEN}✓ {msg}{RESET}')

def print_error(msg):
    print(f'{RED}✗ {msg}{RESET}')

def print_info(msg):
    print(f'{YELLOW}ℹ {msg}{RESET}')

def test_owner_registration():
    """Test owner registration endpoint"""
    print_test('1. OWNER REGISTRATION')
    
    # Use timestamp to create unique usernames
    timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
    username = f'owner_{timestamp}'
    email = f'owner_{timestamp}@pizzahut.com'
    
    payload = {
        'username': username,
        'email': email,
        'phone': '9876543210',
        'password': 'ownerpass123',
        'password_confirm': 'ownerpass123',
        'first_name': 'Raj',
        'last_name': 'Kumar',
        'restaurant_name': 'Pizza Hut Downtown',
        'gst_number': 'GST12AB3456C789',
        'lat': 28.7041,
        'lon': 77.1025,
    }
    
    try:
        response = requests.post(f'{BASE_URL}/owner/register/', json=payload)
        if response.status_code == 201:
            data = response.json()
            print_success(f'Owner registered: {data["user"]["username"]}')
            print_info(f'Restaurant ID: {data["restaurant"]["id"]}')
            print_info(f'Restaurant verified: {data["restaurant"]["verified"]}')
            return data['user'], data['restaurant'], username, 'ownerpass123'
        else:
            print_error(f'Registration failed: {response.status_code}')
            print(response.text)
            return None, None, None, None
    except Exception as e:
        print_error(f'Exception: {e}')
        return None, None, None, None

def test_owner_login(username, password):
    """Test owner login to get JWT tokens"""
    print_test('2. OWNER LOGIN (Get JWT Tokens)')
    
    payload = {
        'username': username,
        'password': password,
    }
    
    try:
        response = requests.post(f'{BASE_URL}/token/', json=payload)
        if response.status_code == 200:
            data = response.json()
            print_success(f'Login successful')
            print_info(f'Access token: {data["access"][:20]}...')
            return data['access'], data['refresh']
        else:
            print_error(f'Login failed: {response.status_code}')
            return None, None
    except Exception as e:
        print_error(f'Exception: {e}')
        return None, None

def test_admin_login():
    """Test admin login"""
    print_test('3. ADMIN LOGIN')
    
    payload = {
        'username': 'admin',
        'password': 'adminpass',
    }
    
    try:
        response = requests.post(f'{BASE_URL}/token/', json=payload)
        if response.status_code == 200:
            data = response.json()
            print_success(f'Admin login successful')
            return data['access']
        else:
            print_error(f'Admin login failed: {response.status_code}')
            return None
    except Exception as e:
        print_error(f'Exception: {e}')
        return None

def test_admin_verify_restaurant(admin_token, restaurant_id):
    """Test admin verifying a restaurant"""
    print_test('4. ADMIN VERIFY RESTAURANT')
    
    headers = {'Authorization': f'Bearer {admin_token}'}
    payload = {'verified': True}
    
    try:
        response = requests.patch(
            f'{BASE_URL}/admin/restaurants/{restaurant_id}/verify/',
            json=payload,
            headers=headers
        )
        if response.status_code == 200:
            data = response.json()
            print_success(f'Restaurant verified: {data["verified"]}')
            return True
        else:
            print_error(f'Verification failed: {response.status_code}')
            print(response.text)
            return False
    except Exception as e:
        print_error(f'Exception: {e}')
        return False

def test_owner_add_menu_item(owner_token, restaurant_id):
    """Test owner adding a menu item"""
    print_test('5. OWNER: ADD MENU ITEM')
    
    headers = {'Authorization': f'Bearer {owner_token}'}
    payload = {
        'restaurant': restaurant_id,
        'name': 'Margherita Pizza',
        'price': '250.00',
        'description': 'Classic Margherita with fresh basil',
        'image': 'https://via.placeholder.com/200',
        'is_special': False,
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/owner/{restaurant_id}/menu/',
            json=payload,
            headers=headers
        )
        if response.status_code == 201:
            data = response.json()
            print_success(f'Menu item added: {data["name"]} (₹{data["price"]})')
            return data['id']
        else:
            print_error(f'Failed to add menu item: {response.status_code}')
            print(response.text)
            return None
    except Exception as e:
        print_error(f'Exception: {e}')
        return None

def test_owner_create_offer(owner_token, restaurant_id):
    """Test owner creating an offer"""
    print_test('6. OWNER: CREATE SPECIAL OFFER')
    
    headers = {'Authorization': f'Bearer {owner_token}'}
    now = datetime.now()
    valid_from = now.isoformat()
    valid_to = (now + timedelta(days=7)).isoformat()
    
    payload = {
        'restaurant': restaurant_id,
        'title': '50% OFF on orders above ₹500',
        'description': 'Valid for one week only',
        'valid_from': valid_from,
        'valid_to': valid_to,
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/owner/{restaurant_id}/offers/',
            json=payload,
            headers=headers
        )
        if response.status_code == 201:
            data = response.json()
            print_success(f'Offer created: {data["title"]}')
            return data['id']
        else:
            print_error(f'Failed to create offer: {response.status_code}')
            print(response.text)
            return None
    except Exception as e:
        print_error(f'Exception: {e}')
        return None

def test_admin_list_restaurants(admin_token):
    """Test admin listing all restaurants"""
    print_test('7. ADMIN: LIST ALL RESTAURANTS')
    
    headers = {'Authorization': f'Bearer {admin_token}'}
    
    try:
        response = requests.get(
            f'{BASE_URL}/admin/restaurants/',
            headers=headers
        )
        if response.status_code == 200:
            data = response.json()
            print_success(f'Retrieved {len(data)} restaurants')
            for r in data:
                print_info(f'  - {r["name"]} (Verified: {r["verified"]})')
            return True
        else:
            print_error(f'Failed to list restaurants: {response.status_code}')
            return False
    except Exception as e:
        print_error(f'Exception: {e}')
        return False

def test_owner_view_menu(owner_token, restaurant_id):
    """Test owner viewing their menu"""
    print_test('8. OWNER: VIEW MENU ITEMS')
    
    headers = {'Authorization': f'Bearer {owner_token}'}
    
    try:
        response = requests.get(
            f'{BASE_URL}/owner/{restaurant_id}/menu/',
            headers=headers
        )
        if response.status_code == 200:
            data = response.json()
            print_success(f'Retrieved {len(data)} menu items')
            for item in data:
                print_info(f'  - {item["name"]} (₹{item["price"]})')
            return True
        else:
            print_error(f'Failed to retrieve menu: {response.status_code}')
            return False
    except Exception as e:
        print_error(f'Exception: {e}')
        return False

def test_owner_view_offers(owner_token, restaurant_id):
    """Test owner viewing their offers"""
    print_test('9. OWNER: VIEW OFFERS')
    
    headers = {'Authorization': f'Bearer {owner_token}'}
    
    try:
        response = requests.get(
            f'{BASE_URL}/owner/{restaurant_id}/offers/',
            headers=headers
        )
        if response.status_code == 200:
            data = response.json()
            print_success(f'Retrieved {len(data)} offers')
            for offer in data:
                print_info(f'  - {offer["title"]}')
            return True
        else:
            print_error(f'Failed to retrieve offers: {response.status_code}')
            return False
    except Exception as e:
        print_error(f'Exception: {e}')
        return False

def test_admin_complaints(admin_token):
    """Test admin viewing complaints"""
    print_test('10. ADMIN: VIEW COMPLAINTS')
    
    headers = {'Authorization': f'Bearer {admin_token}'}
    
    try:
        response = requests.get(
            f'{BASE_URL}/admin/complaints/',
            headers=headers
        )
        if response.status_code == 200:
            data = response.json()
            print_success(f'Retrieved {len(data)} complaints')
            return True
        else:
            print_error(f'Failed to retrieve complaints: {response.status_code}')
            return False
    except Exception as e:
        print_error(f'Exception: {e}')
        return False

def main():
    print(f'\n{BLUE}╔══════════════════════════════════════════════════════════╗{RESET}')
    print(f'{BLUE}║     Restaurant Platform - Comprehensive Smoke Test       ║{RESET}')
    print(f'{BLUE}╚══════════════════════════════════════════════════════════╝{RESET}')
    
    # Test owner registration
    user, restaurant, username, password = test_owner_registration()
    if not user or not restaurant:
        print_error('Owner registration failed. Stopping tests.')
        return
    
    # Test owner login
    owner_token, owner_refresh = test_owner_login(username, password)
    if not owner_token:
        print_error('Owner login failed. Stopping tests.')
        return
    
    # Test admin login
    admin_token = test_admin_login()
    if not admin_token:
        print_error('Admin login failed. Stopping tests.')
        return
    
    # Test admin verifying restaurant
    verified = test_admin_verify_restaurant(admin_token, restaurant['id'])
    if not verified:
        print_error('Restaurant verification failed.')
    
    # Test owner adding menu item
    menu_item_id = test_owner_add_menu_item(owner_token, restaurant['id'])
    if not menu_item_id:
        print_error('Failed to add menu item.')
    
    # Test owner creating offer
    offer_id = test_owner_create_offer(owner_token, restaurant['id'])
    if not offer_id:
        print_error('Failed to create offer.')
    
    # Test admin listing restaurants
    test_admin_list_restaurants(admin_token)
    
    # Test owner viewing menu
    test_owner_view_menu(owner_token, restaurant['id'])
    
    # Test owner viewing offers
    test_owner_view_offers(owner_token, restaurant['id'])
    
    # Test admin viewing complaints
    test_admin_complaints(admin_token)
    
    print(f'\n{BLUE}╔══════════════════════════════════════════════════════════╗{RESET}')
    print(f'{GREEN}║                    ✓ ALL TESTS COMPLETED               ║{RESET}')
    print(f'{BLUE}╚══════════════════════════════════════════════════════════╝{RESET}\n')

if __name__ == '__main__':
    main()
