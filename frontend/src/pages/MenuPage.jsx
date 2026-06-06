import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { menuAPI, restaurantAPI } from '../services/api'
import MenuCard from '../components/MenuCard'
import { RestaurantChat } from '../components'
import { useCartStore, useUIStore } from '../store'

export const MenuPage = () => {
  const { restaurantId } = useParams()
  const [menu, setMenu] = useState([])
  const [restaurant, setRestaurant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showChat, setShowChat] = useState(false)
  const { addItem, setRestaurant: setRestaurantInCart } = useCartStore()
  const { showToast } = useUIStore()
  const navigate = useNavigate()

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch menu
        const menuRes = await menuAPI.getMenuByRestaurant(restaurantId)
        setMenu(menuRes.data)
        setRestaurantInCart({ id: restaurantId })
        
        // Fetch restaurant details
        const restaurantRes = await restaurantAPI.getRestaurantDetail(restaurantId)
        setRestaurant(restaurantRes.data)
      } catch (error) {
        console.error('Failed to fetch data:', error)
        showToast('Failed to fetch menu', 'error')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [restaurantId, showToast, setRestaurantInCart])

  const handleLike = async (itemId) => {
    try {
      const res = await menuAPI.likeMenuItem(itemId)
      const data = res.data || {}
      setMenu((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? { ...item, likes_count: data.likes_count ?? item.likes_count, liked: data.liked ?? !item.liked }
            : item
        )
      )
      showToast(data.liked ? 'Liked!' : 'Unliked!', 'success')
    } catch (error) {
      showToast('Failed to like item', 'error')
    }
  }

  const handleAddToCart = (item, portion = 'full') => {
    addItem(item, 1, portion)
    showToast(`${item.name} added to cart (${portion})!`, 'success')
  }

  if (loading) {
    return <div className="container py-8">Loading menu...</div>
  }

  return (
    <div className="container py-8">
      <button type="button" onClick={() => navigate('/')} className="btn-secondary mb-4">
        ← Back to Restaurants
      </button>
      
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">{restaurant?.name || 'Menu'}</h1>
        <button 
          type="button"
          onClick={() => setShowChat(!showChat)}
          className="btn-secondary flex items-center gap-2"
        >
          💬 {showChat ? 'Hide Chat' : 'Chat with Restaurant'}
        </button>
      </div>

      {/* Restaurant Chat */}
      {showChat && (
        <div className="mb-8">
          <RestaurantChat 
            restaurantId={restaurantId}
            restaurantName={restaurant?.name || 'Restaurant'}
          />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {menu.map((item) => (
          <MenuCard key={item.id} item={item} onAdd={handleAddToCart} onLike={handleLike} />
        ))}
      </div>
      <div className="sticky bottom-4 right-4 flex gap-2 justify-end">
        <button type="button" onClick={() => navigate('/cart')} className="btn-primary">
          🛒 View Cart
        </button>
      </div>
    </div>
  )
}

