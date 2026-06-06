import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { orderAPI, paymentAPI } from '../services/api'
import { useCartStore, useUIStore } from '../store'

export const PaymentPage = () => {
  const navigate = useNavigate()
  const { items, restaurant, clearCart } = useCartStore()
  const { showToast } = useUIStore()
  
  // Address states
  const [useCurrentLocation, setUseCurrentLocation] = useState(true)
  const [currentLocation, setCurrentLocation] = useState(null)
  const [manualAddress, setManualAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipcode: '',
  })
  
  // Payment & Promo states
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [promoCode, setPromoCode] = useState('')
  const [discount, setDiscount] = useState(0)
  const [paymentDetails, setPaymentDetails] = useState({
    upi: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
  })
  
  // Order states
  const [loading, setLoading] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [orderId, setOrderId] = useState(null)
  const [orderStatus, setOrderStatus] = useState('pending')
  const [placedAddress, setPlacedAddress] = useState(null)
  const [placedPaymentMethod, setPlacedPaymentMethod] = useState(null)
  const [placedAmount, setPlacedAmount] = useState(0)

  // Fetch authoritative order after placement
  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderPlaced || !orderId) return
      try {
        const res = await orderAPI.getOrder(orderId)
        const order = res.data
        setOrderStatus(order.status)
        if (order.delivery_address) setPlacedAddress(order.delivery_address)
        if (order.payment) {
          setPlacedPaymentMethod(order.payment.method)
          setPlacedAmount(Number(order.payment.amount))
        }
      } catch (err) {
        console.error('Failed to fetch order:', err)
      }
    }
    fetchOrder()
  }, [orderPlaced, orderId])

  const multiplier = (p) => (p === 'quarter' ? 0.25 : p === 'half' ? 0.5 : 1)
  const total = items.reduce((sum, item) => {
    const price = parseFloat(item.price || 0) * multiplier(item.portion || 'full')
    return sum + price * (item.qty || 1)
  }, 0)
  const finalAmount = total - discount

  // Get current location on mount
  useEffect(() => {
    if (useCurrentLocation && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
            address: `Latitude: ${position.coords.latitude.toFixed(4)}, Longitude: ${position.coords.longitude.toFixed(4)}`,
          })
        },
        (error) => {
          console.error('Error getting location:', error)
          showToast('Could not get current location', 'error')
        }
      )
    }
  }, [useCurrentLocation])

  const handleApplyPromo = () => {
    // Simple promo code logic
    const promoCodes = {
      'WELCOME10': 0.1,
      'SAVE20': 0.2,
      'FLAT50': 50,
    }
    
    if (promoCodes[promoCode]) {
      const discountAmount = typeof promoCodes[promoCode] === 'number' && promoCodes[promoCode] < 1 
        ? total * promoCodes[promoCode]
        : promoCodes[promoCode]
      
      setDiscount(discountAmount)
      showToast(`Promo code applied! Discount: ₹${discountAmount.toFixed(2)}`, 'success')
    } else {
      showToast('Invalid promo code', 'error')
    }
  }

  const handlePayment = async () => {
    if (!restaurant) {
      showToast('No restaurant selected', 'error')
      return
    }

    // Validate address
    if (useCurrentLocation && !currentLocation) {
      showToast('Please enable location access', 'error')
      return
    }

    if (!useCurrentLocation) {
      if (!manualAddress.street || !manualAddress.city || !manualAddress.state) {
        showToast('Please fill all address fields', 'error')
        return
      }
    }

    // Validate payment details
    if (paymentMethod === 'upi' && !paymentDetails.upi) {
      showToast('Please enter UPI ID', 'error')
      return
    }

    if (paymentMethod === 'card' && (!paymentDetails.cardNumber || !paymentDetails.cardExpiry || !paymentDetails.cardCvv)) {
      showToast('Please fill all card details', 'error')
      return
    }

    setLoading(true)
    try {
      // Prepare address
      const address = useCurrentLocation
        ? currentLocation.address
        : `${manualAddress.street}, ${manualAddress.city}, ${manualAddress.state} ${manualAddress.zipcode}`

      // Create order
      const orderRes = await orderAPI.createOrder({
        restaurant: restaurant.id,
        items: items.map((item) => ({
          menu_item_id: item.id,
          qty: item.qty,
          portion: item.portion || 'full',
        })),
        delivery_address: address,
        notes: `Payment: ${paymentMethod}`,
      })

      setOrderId(orderRes.data.id)
      setPlacedAddress(address)

      // Create payment
      await paymentAPI.createPayment({
        order_id: orderRes.data.id,
        method: paymentMethod,
        amount: finalAmount,
      })

      // store payment info for confirmation screen
      setPlacedPaymentMethod(paymentMethod)
      setPlacedAmount(finalAmount)

      // Simulate order status updates
      setOrderStatus('confirmed')
      setOrderPlaced(true)
      
      // Auto-update status after delays
      setTimeout(() => setOrderStatus('preparing'), 3000)
      setTimeout(() => setOrderStatus('ready'), 8000)
      setTimeout(() => setOrderStatus('out_for_delivery'), 13000)

      clearCart()
    } catch (error) {
      showToast('Payment failed: ' + (error.response?.data?.detail || 'Unknown error'), 'error')
      console.error(error)
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="container py-12">
        <div className="text-center">
          <p className="text-2xl mb-4">🛒 Cart is empty</p>
          <a href="/" className="btn-primary px-6 py-2">Continue Shopping</a>
        </div>
      </div>
    )
  }

  // Success screen
  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center py-12">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-3xl shadow-2xl p-8 text-center">
            <div className="mb-6">
              <div className="inline-block h-20 w-20 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center animate-bounce">
                <span className="text-4xl">✓</span>
              </div>
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
            <p className="text-gray-600 mb-2">Order ID: <span className="font-bold text-orange-600">#{orderId}</span></p>
            {placedAddress && (
              <p className="text-gray-700 mb-2"><strong>Delivery Address:</strong> {placedAddress}</p>
            )}
            <p className="text-gray-700 mb-2"><strong>Payment:</strong> {placedPaymentMethod === 'card' ? 'Card' : placedPaymentMethod === 'upi' ? 'UPI' : placedPaymentMethod} — <span className="font-bold">₹{placedAmount.toFixed(2)}</span></p>
            <p className="text-sm text-green-600 font-semibold mb-4">Payment completed ✓</p>
            
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 mb-6 border border-blue-200">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Order Status</h2>
              
              <div className="space-y-4">
                {['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery'].map((status, index) => (
                  <div key={status} className="flex items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold mr-3 ${
                      ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery'].indexOf(orderStatus) >= index
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-300 text-gray-600'
                    }`}>
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 capitalize">
                        {status === 'out_for_delivery' ? 'Out for Delivery' : status}
                      </p>
                      <p className="text-sm text-gray-600">
                        {status === orderStatus ? '🟢 Current' : status === 'pending' ? '⏳ Pending' : '✓ Completed'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-orange-50 rounded-xl p-4 mb-6 border border-orange-200">
              <p className="text-sm text-gray-600 mb-2">Estimated Delivery Time</p>
              <p className="text-2xl font-bold text-orange-600">30-45 minutes</p>
            </div>

            <div className="space-y-3 border-t pt-6">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="w-full btn-primary py-3 rounded-lg font-bold"
              >
                Continue Shopping
              </button>
              <button
                type="button"
                onClick={() => navigate('/chat')}
                className="w-full btn-secondary py-3 rounded-lg font-bold"
              >
                Chat with Restaurant
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8 text-center text-gray-900">🛍️ Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Address Section */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-orange-100">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">📍</span>
                <h2 className="text-2xl font-bold text-gray-900">Delivery Address</h2>
              </div>

              <div className="space-y-4">
                <label className="flex items-center p-4 border-2 rounded-xl cursor-pointer hover:bg-blue-50 transition" style={{borderColor: useCurrentLocation ? '#FF6B35' : '#ddd'}}>
                  <input
                    type="radio"
                    checked={useCurrentLocation}
                    onChange={() => setUseCurrentLocation(true)}
                    className="mr-3 w-5 h-5"
                  />
                  <div className="flex-1">
                    <p className="font-bold text-gray-900">Use Current Location</p>
                    {currentLocation && <p className="text-sm text-gray-600">{currentLocation.address}</p>}
                  </div>
                </label>

                <label className="flex items-center p-4 border-2 rounded-xl cursor-pointer hover:bg-blue-50 transition" style={{borderColor: !useCurrentLocation ? '#FF6B35' : '#ddd'}}>
                  <input
                    type="radio"
                    checked={!useCurrentLocation}
                    onChange={() => setUseCurrentLocation(false)}
                    className="mr-3 w-5 h-5"
                  />
                  <div className="flex-1">
                    <p className="font-bold text-gray-900">Enter Address Manually</p>
                  </div>
                </label>

                {!useCurrentLocation && (
                  <div className="bg-blue-50 rounded-xl p-4 space-y-3 border border-blue-200">
                    <input
                      type="text"
                      placeholder="Street Address"
                      value={manualAddress.street}
                      onChange={(e) => setManualAddress({...manualAddress, street: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-orange-500"
                    />
                    <input
                      type="text"
                      placeholder="City"
                      value={manualAddress.city}
                      onChange={(e) => setManualAddress({...manualAddress, city: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-orange-500"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="State"
                        value={manualAddress.state}
                        onChange={(e) => setManualAddress({...manualAddress, state: e.target.value})}
                        className="px-4 py-2 border rounded-lg focus:outline-none focus:border-orange-500"
                      />
                      <input
                        type="text"
                        placeholder="Zip Code"
                        value={manualAddress.zipcode}
                        onChange={(e) => setManualAddress({...manualAddress, zipcode: e.target.value})}
                        className="px-4 py-2 border rounded-lg focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Promo Code Section */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-orange-100">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">🎟️</span>
                <h2 className="text-2xl font-bold text-gray-900">Promo Code</h2>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter promo code (e.g., WELCOME10, SAVE20, FLAT50)"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 font-bold transition"
                >
                  Apply
                </button>
              </div>
              {discount > 0 && (
                <p className="text-green-600 mt-3 font-bold">✓ Discount: ₹{discount.toFixed(2)}</p>
              )}
            </div>

            {/* Payment Method Section */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-orange-100">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">💳</span>
                <h2 className="text-2xl font-bold text-gray-900">Payment Method</h2>
              </div>

              <div className="space-y-4 mb-6">
                {['upi', 'card', 'cash'].map((method) => (
                  <label
                    key={method}
                    className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition ${
                      paymentMethod === method
                        ? 'border-orange-500 bg-orange-50'
                        : 'border-gray-300 hover:border-orange-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={method}
                      checked={paymentMethod === method}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mr-3 w-5 h-5"
                    />
                    <span className="font-bold text-lg capitalize">
                      {method === 'upi' ? '📱 UPI' : method === 'card' ? '💳 Card' : '💰 Cash on Delivery'}
                    </span>
                  </label>
                ))}
              </div>

              {/* Payment Details Input */}
              {paymentMethod === 'upi' && (
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <label className="block text-sm font-bold text-gray-900 mb-2">UPI ID</label>
                  <input
                    type="text"
                    placeholder="yourname@upi"
                    value={paymentDetails.upi}
                    onChange={(e) => setPaymentDetails({...paymentDetails, upi: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-blue-300 rounded-lg focus:outline-none focus:border-orange-500"
                  />
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="bg-blue-50 rounded-xl p-4 space-y-3 border border-blue-200">
                  <div>
                    <label className="block text-sm font-bold text-gray-900 mb-2">Card Number</label>
                    <input
                      type="text"
                      placeholder="1234 5678 9012 3456"
                      value={paymentDetails.cardNumber}
                      onChange={(e) => setPaymentDetails({...paymentDetails, cardNumber: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-blue-300 rounded-lg focus:outline-none focus:border-orange-500"
                      maxLength="19"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2">Expiry</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={paymentDetails.cardExpiry}
                        onChange={(e) => setPaymentDetails({...paymentDetails, cardExpiry: e.target.value})}
                        className="w-full px-4 py-3 border-2 border-blue-300 rounded-lg focus:outline-none focus:border-orange-500"
                        maxLength="5"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2">CVV</label>
                      <input
                        type="text"
                        placeholder="123"
                        value={paymentDetails.cardCvv}
                        onChange={(e) => setPaymentDetails({...paymentDetails, cardCvv: e.target.value})}
                        className="w-full px-4 py-3 border-2 border-blue-300 rounded-lg focus:outline-none focus:border-orange-500"
                        maxLength="3"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'cash' && (
                <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                  <p className="text-green-700 font-bold">✓ Pay cash when order arrives</p>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-orange-100 sticky top-4">
              <h2 className="text-2xl font-bold mb-4 text-gray-900">Order Summary</h2>
              
              <div className="space-y-3 mb-4 pb-4 border-b">
                {items.map((item) => (
                  <div key={`${item.id}-${item.portion}`} className="flex justify-between text-sm">
                    <span className="text-gray-700">{item.name} × {item.qty}</span>
                        <span className="font-bold text-gray-900">₹{((parseFloat(item.price||0) * multiplier(item.portion||'full')) * item.qty).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-sm mb-4 pb-4 border-b">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600 font-bold">
                    <span>Discount</span>
                    <span>-₹{discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-700">
                  <span>Delivery</span>
                  <span className="text-green-600 font-bold">Free</span>
                </div>
              </div>

              <div className="flex justify-between text-2xl font-bold mb-6 text-orange-600">
                <span>Total</span>
                <span>₹{finalAmount.toFixed(2)}</span>
              </div>

              <button
                type="button"
                onClick={handlePayment}
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-xl hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 transition text-lg"
              >
                {loading ? '⏳ Processing...' : `Pay ₹${finalAmount.toFixed(2)}`}
              </button>

              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="w-full py-3 bg-gray-100 text-gray-900 font-bold rounded-xl hover:bg-gray-200 mt-2 transition"
              >
                Back to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PaymentPage
