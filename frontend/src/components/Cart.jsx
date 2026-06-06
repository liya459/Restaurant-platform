import React from 'react'
import { useCartStore } from '../store'

export const Cart = ({ onCheckout }) => {
  const { items, removeItem, updateQuantity } = useCartStore()

  if (items.length === 0) {
    return <div className="card text-center py-8">Your cart is empty</div>
  }

  const multiplier = (p) => (p === 'quarter' ? 0.25 : p === 'half' ? 0.5 : 1)
  const total = items.reduce((sum, item) => {
    const price = parseFloat(item.price || 0) * multiplier(item.portion || 'full')
    return sum + price * (item.qty || 1)
  }, 0)

  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-4">Your Cart</h2>
      <div className="space-y-4 mb-6">
        {items.map((item) => (
          <div key={`${item.id}-${item.portion}`} className="flex justify-between items-center border-b pb-3">
            <div className="flex-1">
              <h3 className="font-medium">{item.name}</h3>
              <p className="text-xs text-gray-500">{item.portion}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(item.id, item.portion, item.qty - 1)}
                className="btn-secondary px-2 py-1 text-sm"
              >
                -
              </button>
              <span className="px-3">{item.qty}</span>
              <button
                onClick={() => updateQuantity(item.id, item.portion, item.qty + 1)}
                className="btn-secondary px-2 py-1 text-sm"
              >
                +
              </button>
              <span className="font-bold">₹{( (parseFloat(item.price||0) * multiplier(item.portion||'full')) * item.qty ).toFixed(2)}</span>
              <button
                onClick={() => removeItem(item.id, item.portion)}
                className="text-red-500 hover:text-red-700"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="border-t pt-4">
        <div className="flex justify-between text-lg font-bold mb-4">
          <span>Total:</span>
          <span>₹{total.toFixed(2)}</span>
        </div>
        <button onClick={onCheckout} className="w-full btn-primary">
          Proceed to Checkout
        </button>
      </div>
    </div>
  )
}
