import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Cart } from '../components'
import { useCartStore } from '../store'

export const CartPage = () => {
  const navigate = useNavigate()
  const { items } = useCartStore()

  const handleCheckout = () => {
    if (items.length === 0) {
      alert('Cart is empty')
      return
    }
    navigate('/payment')
  }

  return (
    <div className="container py-8">
      <button type="button" onClick={() => navigate('/')} className="btn-secondary mb-4">
        ← Continue Shopping
      </button>
      <Cart onCheckout={handleCheckout} />
    </div>
  )
}
