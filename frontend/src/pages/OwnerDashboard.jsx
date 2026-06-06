import { useState, useEffect } from 'react'
import { ownerAPI } from '../services/api'
import { useAuthStore, useUIStore } from '../store'

export default function OwnerDashboard() {
  const user = useAuthStore((state) => state.user)
  const { showToast } = useUIStore()
  const [activeTab, setActiveTab] = useState('menu')
  const [restaurants, setRestaurants] = useState([])
  const [selectedRestaurant, setSelectedRestaurant] = useState(null)
  const [restaurantName, setRestaurantName] = useState(null)
  const [menuItems, setMenuItems] = useState([])
  const [offers, setOffers] = useState([])
  const [orders, setOrders] = useState([])
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [showAddMenu, setShowAddMenu] = useState(false)
  const [showAddOffer, setShowAddOffer] = useState(false)
  const [showEditMenu, setShowEditMenu] = useState(false)
  const [showEditOffer, setShowEditOffer] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [editingOffer, setEditingOffer] = useState(null)
  const [formData, setFormData] = useState({})
  const [orderStatusFilter, setOrderStatusFilter] = useState('')
  const [menuImage, setMenuImage] = useState(null)
  const [offerImage, setOfferImage] = useState(null)
  const [menuPreview, setMenuPreview] = useState(null)
  const [offerPreview, setOfferPreview] = useState(null)
  const [replyingToMessage, setReplyingToMessage] = useState(null)
  const [replyText, setReplyText] = useState('')
  const PLACEHOLDER_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect fill="%23f3f4f6" width="100%" height="100%"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23999" font-size="28">No Image</text></svg>'
  const [menuImageFile, setMenuImageFile] = useState(null)
  const [offerImageFile, setOfferImageFile] = useState(null)

  // Fetch user's owned restaurant on component mount
  useEffect(() => {
    const fetchOwnedRestaurant = async () => {
      try {
        const res = await ownerAPI.getOwnedRestaurants()
        if (res.data && res.data.length > 0) {
          // Owner can only have one restaurant, take the first one
          setSelectedRestaurant(res.data[0].id)
          setRestaurantName(res.data[0].name)
        } else {
          console.warn('No restaurant found for this owner')
        }
      } catch (error) {
        console.error('Error fetching owned restaurant:', error)
      }
    }

    fetchOwnedRestaurant()
  }, [])

  // Fetch restaurant details when selected
  useEffect(() => {
    if (!selectedRestaurant) return

    const fetchRestaurantDetails = async () => {
      try {
        const res = await ownerAPI.getRestaurant(selectedRestaurant)
        setRestaurantName(res.data?.name || 'Restaurant')
      } catch (error) {
        console.error('Error fetching restaurant:', error)
        setRestaurantName('Restaurant')
      }
    }

    fetchRestaurantDetails()
  }, [selectedRestaurant])

  // Load data when restaurant is selected
  useEffect(() => {
    if (!selectedRestaurant) return

    const loadData = async () => {
      setLoading(true)
      try {
        switch (activeTab) {
          case 'menu':
            const menuRes = await ownerAPI.getMenu(selectedRestaurant)
            setMenuItems(menuRes.data)
            break
          case 'offers':
            const offerRes = await ownerAPI.getOffers(selectedRestaurant)
            console.log('Offers loaded:', offerRes.data)
            setOffers(offerRes.data)
            break
          case 'orders':
            const params = {}
            if (orderStatusFilter) params.status = orderStatusFilter
            const orderRes = await ownerAPI.getOrders(selectedRestaurant, orderStatusFilter)
            setOrders(orderRes.data)
            break
          case 'messages':
            const msgRes = await ownerAPI.getMessages(selectedRestaurant)
            setMessages(msgRes.data)
            break
        }
      } catch (error) {
        console.error(`Error loading ${activeTab}:`, error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [activeTab, selectedRestaurant, orderStatusFilter])

  const handleMenuImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setMenuImageFile(file)
      setMenuImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setMenuPreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleOfferImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setOfferImageFile(file)
      setOfferImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setOfferPreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleReplyMessage = async (message) => {
    if (!replyText.trim()) {
      showToast('Please type a message', 'error')
      return
    }

    try {
      await ownerAPI.replyToMessage(selectedRestaurant, {
        message: replyText,
        receiver_id: message.sender_id,
      })
      setReplyText('')
      setReplyingToMessage(null)
      showToast('Reply sent!', 'success')
      
      // Reload messages
      const msgRes = await ownerAPI.getMessages(selectedRestaurant)
      setMessages(msgRes.data)
    } catch (error) {
      console.error('Error sending reply:', error)
      showToast('Failed to send reply', 'error')
    }
  }

  const handleAddMenuItem = async (e) => {
    e.preventDefault()
    try {
      const fd = new FormData()
      fd.append('name', formData.name || '')
      fd.append('price', formData.price || '')
      fd.append('description', formData.description || '')
      fd.append('is_special', formData.is_special ? 'true' : 'false')
      if (menuImageFile) fd.append('image', menuImageFile)
      await ownerAPI.createMenuItem(selectedRestaurant, fd)
      const res = await ownerAPI.getMenu(selectedRestaurant)
      setMenuItems(res.data)
      setFormData({})
      setMenuImage(null)
      setMenuPreview(null)
      setShowAddMenu(false)
      showToast('Menu item added', 'success')
    } catch (error) {
      console.error('Error adding menu item:', error)
      showToast('Failed to add menu item', 'error')
    }
  }

  const handleDeleteMenuItem = async (itemId) => {
    if (window.confirm('Delete this menu item?')) {
      try {
        await ownerAPI.deleteMenuItem(selectedRestaurant, itemId)
        setMenuItems(menuItems.filter((item) => item.id !== itemId))
      } catch (error) {
        console.error('Error deleting menu item:', error)
      }
    }
  }

  const handleEditMenuItem = (item) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      price: item.price,
      description: item.description,
      image: item.image,
    })
    setMenuPreview(item.image)
    setShowEditMenu(true)
  }

  const handleUpdateMenuItem = async (e) => {
    e.preventDefault()
    try {
      const fd = new FormData()
      fd.append('name', formData.name || '')
      fd.append('price', formData.price || '')
      fd.append('description', formData.description || '')
      fd.append('is_special', formData.is_special ? 'true' : 'false')
      // if a new file was selected, append it
      if (menuImageFile) fd.append('image', menuImageFile)
      await ownerAPI.updateMenuItem(selectedRestaurant, editingItem.id, fd)
      const res = await ownerAPI.getMenu(selectedRestaurant)
      setMenuItems(res.data)
      setFormData({})
      setMenuImage(null)
      setMenuPreview(null)
      setShowEditMenu(false)
      setEditingItem(null)
      showToast('Menu item updated', 'success')
    } catch (error) {
      console.error('Error updating menu item:', error)
      showToast('Failed to update menu item', 'error')
    }
  }

  const handleAddOffer = async (e) => {
    e.preventDefault()
    try {
      await ownerAPI.createOffer(selectedRestaurant, formData)
      const res = await ownerAPI.getOffers(selectedRestaurant)
      setOffers(res.data)
      setFormData({})
      setOfferImage(null)
      setOfferPreview(null)
      setShowAddOffer(false)
    } catch (error) {
      console.error('Error adding offer:', error)
    }
  }

  const handleDeleteOffer = async (offerId) => {
    if (window.confirm('Delete this offer?')) {
      try {
        await ownerAPI.deleteOffer(selectedRestaurant, offerId)
        setOffers(offers.filter((offer) => offer.id !== offerId))
      } catch (error) {
        console.error('Error deleting offer:', error)
      }
    }
  }

  const handleEditOffer = (offer) => {
    setEditingOffer(offer)
    setFormData({
      title: offer.title,
      description: offer.description,
      valid_from: offer.valid_from,
      valid_to: offer.valid_to,
    })
    setOfferPreview(offer.image || null)
    setShowEditOffer(true)
  }

  const handleUpdateOffer = async (e) => {
    e.preventDefault()
    try {
      const updateData = {
        ...formData,
        image: offerPreview,
      }
      await ownerAPI.updateOffer(selectedRestaurant, editingOffer.id, updateData)
      const res = await ownerAPI.getOffers(selectedRestaurant)
      setOffers(res.data)
      setFormData({})
      setOfferImage(null)
      setOfferPreview(null)
      setShowEditOffer(false)
      setEditingOffer(null)
    } catch (error) {
      console.error('Error updating offer:', error)
    }
  }

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await ownerAPI.updateOrderStatus(selectedRestaurant, orderId, newStatus)
      const res = await ownerAPI.getOrders(selectedRestaurant, orderStatusFilter)
      setOrders(res.data)
    } catch (error) {
      console.error('Error updating order status:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-12 w-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center">
              <span className="text-white text-xl font-bold">🍕</span>
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-black text-gray-900">Restaurant Hub</h1>
              <p className="text-gray-600 text-sm">Welcome back, <span className="font-semibold text-orange-600">{user?.username}</span></p>
            </div>
          </div>
        </div>

        {!selectedRestaurant ? (
          <div className="surface-plate rounded-2xl shadow-xl p-12 text-center border border-orange-100">
            <div className="mb-6">
              <div className="inline-block h-16 w-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                <span className="text-3xl">⏳</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Loading your restaurant...</h2>
              <p className="text-gray-600">Please wait while we fetch your restaurant details</p>
            </div>
          </div>
        ) : (
          <>
            {/* Restaurant Info Header */}
            <div className="surface-plate rounded-2xl p-6 mb-8 border border-accent">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                  <span className="text-white text-2xl">🍽️</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600">Managing</p>
                  <h2 className="text-3xl font-bold text-gray-900">{restaurantName || 'Loading...'}</h2>
                  <p className="text-sm text-gray-500 mt-1">Restaurant ID: {selectedRestaurant}</p>
                </div>
              </div>
            </div>

            {/* Modern Tabs */}
            <div className="surface-plate rounded-2xl p-1 mb-8 inline-flex w-full border border-gray-200">
              {['menu', 'offers', 'orders', 'messages'].map((tab) => (
                <button
                  type="button"
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 px-6 py-3 font-bold capitalize rounded-xl transition-all ${
                    activeTab === tab
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md'
                      : 'text-gray-700 hover:text-gray-900'
                  }`}
                >
                  <span className="text-lg mr-2">
                    {tab === 'menu' ? '📋' : tab === 'offers' ? '🎁' : tab === 'orders' ? '📦' : '💬'}
                  </span>
                  {tab}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-600">Loading...</p>
              </div>
            ) : (
              <>
                {/* Menu Tab */}
                {activeTab === 'menu' && (
                  <div>
                    <div className="flex justify-between items-center mb-8">
                      <div>
                        <h2 className="text-3xl font-bold text-gray-900">Menu Items</h2>
                        <p className="text-gray-600 mt-1">Manage your restaurant's menu</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAddMenu(true)}
                        className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl hover:from-orange-600 hover:to-orange-700 font-bold shadow-lg transition-all transform hover:scale-105"
                      >
                        + Add Menu Item
                      </button>
                    </div>

                    {showAddMenu && (
                      <div className="surface-plate rounded-2xl p-8 mb-8 border-2 border-orange-200">
                        <h3 className="text-2xl font-bold mb-6 text-gray-900">Add New Menu Item</h3>
                        <form onSubmit={handleAddMenuItem}>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">Item Name *</label>
                              <input
                                type="text"
                                placeholder="e.g., Margherita Pizza"
                                value={formData.name || ''}
                                onChange={(e) =>
                                  setFormData({ ...formData, name: e.target.value })
                                }
                                required
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">Price (₹) *</label>
                              <input
                                type="number"
                                placeholder="250.00"
                                value={formData.price || ''}
                                onChange={(e) =>
                                  setFormData({ ...formData, price: e.target.value })
                                }
                                required
                                step="0.01"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                            <textarea
                              placeholder="Describe your menu item..."
                              value={formData.description || ''}
                              onChange={(e) =>
                                setFormData({ ...formData, description: e.target.value })
                              }
                              rows="3"
                              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                            />
                          </div>

                          {/* Image Upload Section */}
                          <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-3">Upload Image</label>
                            <div className="border-2 border-dashed border-orange-300 rounded-lg p-6 text-center bg-orange-50 hover:bg-orange-100 transition-colors">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleMenuImageChange}
                                className="hidden"
                                id="menu-image-input"
                              />
                              <label htmlFor="menu-image-input" className="cursor-pointer">
                                {menuPreview ? (
                                  <div className="space-y-3">
                                    <img src={menuPreview} alt="Preview" className="h-32 mx-auto rounded-lg object-cover shadow-md" />
                                    <p className="text-sm text-gray-600">Click to change image</p>
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    <p className="text-3xl">📸</p>
                                    <p className="text-gray-700 font-medium">Click or drag image here</p>
                                    <p className="text-xs text-gray-500">PNG, JPG up to 5MB</p>
                                  </div>
                                )}
                              </label>
                            </div>
                          </div>

                          <div className="flex gap-3 pt-4 border-t border-gray-200">
                            <button
                              type="submit"
                              className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 font-bold transition-all"
                            >
                              Save Item
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowAddMenu(false)
                                setMenuImage(null)
                                setMenuPreview(null)
                              }}
                              className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-bold transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {showEditMenu && editingItem && (
                      <div className="surface-plate rounded-2xl p-8 mb-8 border-2 border-blue-200">
                        <h3 className="text-2xl font-bold mb-6 text-gray-900">Edit Menu Item</h3>
                        <form onSubmit={handleUpdateMenuItem}>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">Item Name *</label>
                              <input
                                type="text"
                                placeholder="e.g., Margherita Pizza"
                                value={formData.name || ''}
                                onChange={(e) =>
                                  setFormData({ ...formData, name: e.target.value })
                                }
                                required
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">Price (₹) *</label>
                              <input
                                type="number"
                                placeholder="250.00"
                                value={formData.price || ''}
                                onChange={(e) =>
                                  setFormData({ ...formData, price: e.target.value })
                                }
                                required
                                step="0.01"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                            <textarea
                              placeholder="Describe your menu item..."
                              value={formData.description || ''}
                              onChange={(e) =>
                                setFormData({ ...formData, description: e.target.value })
                              }
                              rows="3"
                              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                            />
                          </div>

                          {/* Image Upload Section */}
                          <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-3">Upload Image</label>
                            <div className="border-2 border-dashed border-blue-300 rounded-lg p-6 text-center bg-blue-50 hover:bg-blue-100 transition-colors">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleMenuImageChange}
                                className="hidden"
                                id="edit-menu-image-input"
                              />
                              <label htmlFor="edit-menu-image-input" className="cursor-pointer">
                                {menuPreview ? (
                                  <div className="space-y-3">
                                    <img src={menuPreview} alt="Preview" className="h-32 mx-auto rounded-lg object-cover shadow-md" />
                                    <p className="text-sm text-gray-600">Click to change image</p>
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    <p className="text-3xl">📸</p>
                                    <p className="text-gray-700 font-medium">Click or drag image here</p>
                                    <p className="text-xs text-gray-500">PNG, JPG up to 5MB</p>
                                  </div>
                                )}
                              </label>
                            </div>
                          </div>

                          <div className="flex gap-3 pt-4 border-t border-gray-200">
                            <button
                              type="submit"
                              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 font-bold transition-all"
                            >
                              Update Item
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowEditMenu(false)
                                setEditingItem(null)
                                setMenuImage(null)
                                setMenuPreview(null)
                              }}
                              className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-bold transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {menuItems.length === 0 ? (
                      <div className="surface-plate rounded-2xl p-12 text-center border border-gray-200">
                        <p className="text-xl text-gray-600">📭 No menu items yet</p>
                        <p className="text-gray-500 mt-2">Click "Add Menu Item" to get started</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {menuItems.map((item) => (
                          <div
                            key={item.id}
                            className="surface-plate rounded-xl overflow-hidden hover:shadow-2xl transition-all transform hover:-translate-y-1"
                          >
                            <img src={item.image || PLACEHOLDER_SVG} alt={item.name} className="w-full h-48 object-cover" />
                            <div className="p-5">
                              <div className="flex justify-between items-start mb-3">
                                <h4 className="text-lg font-bold text-gray-900 flex-1">{item.name}</h4>
                                {item.is_special && <span className="text-lg">⭐</span>}
                              </div>
                              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.description}</p>
                              <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-200">
                                <p className="text-2xl font-bold text-orange-600">₹{parseFloat(item.price).toFixed(2)}</p>
                                <div className="text-xs text-gray-500">
                                  <p>❤️ {item.likes_count}</p>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <button
                                  onClick={() => handleEditMenuItem(item)}
                                  className="w-full px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 font-semibold transition-colors"
                                >
                                  ✏️ Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteMenuItem(item.id)}
                                  className="w-full px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-semibold transition-colors"
                                >
                                  🗑️ Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Offers Tab */}
                {activeTab === 'offers' && (
                  <div>
                    <div className="flex justify-between items-center mb-8">
                      <div>
                        <h2 className="text-3xl font-bold text-gray-900">Special Offers</h2>
                        <p className="text-gray-600 mt-1">Create promotions to attract customers</p>
                      </div>
                      <button
                        onClick={() => setShowAddOffer(true)}
                        className="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl hover:from-purple-600 hover:to-purple-700 font-bold shadow-lg transition-all transform hover:scale-105"
                      >
                        + Create Offer
                      </button>
                    </div>

                    {showAddOffer && (
                      <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border-2 border-purple-200">
                        <h3 className="text-2xl font-bold mb-6 text-gray-900">Create New Offer</h3>
                        <form onSubmit={handleAddOffer}>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">Offer Title *</label>
                              <input
                                type="text"
                                placeholder="e.g., 50% OFF on orders above ₹500"
                                value={formData.title || ''}
                                onChange={(e) =>
                                  setFormData({ ...formData, title: e.target.value })
                                }
                                required
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">Valid From *</label>
                              <input
                                type="datetime-local"
                                value={formData.valid_from || ''}
                                onChange={(e) =>
                                  setFormData({ ...formData, valid_from: e.target.value })
                                }
                                required
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Valid To *</label>
                            <input
                              type="datetime-local"
                              value={formData.valid_to || ''}
                              onChange={(e) =>
                                setFormData({ ...formData, valid_to: e.target.value })
                              }
                              required
                              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                            />
                          </div>

                          <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                            <textarea
                              placeholder="Describe your offer, terms & conditions..."
                              value={formData.description || ''}
                              onChange={(e) =>
                                setFormData({ ...formData, description: e.target.value })
                              }
                              rows="3"
                              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                            />
                          </div>

                          {/* Image Upload Section */}
                          <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-3">Upload Offer Banner</label>
                            <div className="border-2 border-dashed border-purple-300 rounded-lg p-6 text-center bg-purple-50 hover:bg-purple-100 transition-colors">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleOfferImageChange}
                                className="hidden"
                                id="offer-image-input"
                              />
                              <label htmlFor="offer-image-input" className="cursor-pointer">
                                {offerPreview ? (
                                  <div className="space-y-3">
                                    <img src={offerPreview} alt="Preview" className="h-40 mx-auto rounded-lg object-cover shadow-md" />
                                    <p className="text-sm text-gray-600">Click to change banner</p>
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    <p className="text-3xl">🎨</p>
                                    <p className="text-gray-700 font-medium">Click or drag banner image here</p>
                                    <p className="text-xs text-gray-500">PNG, JPG up to 5MB</p>
                                  </div>
                                )}
                              </label>
                            </div>
                          </div>

                          <div className="flex gap-3 pt-4 border-t border-gray-200">
                            <button
                              type="submit"
                              className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 font-bold transition-all"
                            >
                              Create Offer
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowAddOffer(false)
                                setOfferImage(null)
                                setOfferPreview(null)
                              }}
                              className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-bold transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {/* Edit Offer Modal */}
                    {showEditOffer && editingOffer && (
                      <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border-2 border-blue-200">
                        <h3 className="text-2xl font-bold mb-6 text-gray-900">Edit Offer</h3>
                        <form onSubmit={handleUpdateOffer}>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">Offer Title *</label>
                              <input
                                type="text"
                                placeholder="e.g., 50% OFF on orders above ₹500"
                                value={formData.title || ''}
                                onChange={(e) =>
                                  setFormData({ ...formData, title: e.target.value })
                                }
                                required
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">Valid From *</label>
                              <input
                                type="datetime-local"
                                value={formData.valid_from || ''}
                                onChange={(e) =>
                                  setFormData({ ...formData, valid_from: e.target.value })
                                }
                                required
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Valid To *</label>
                            <input
                              type="datetime-local"
                              value={formData.valid_to || ''}
                              onChange={(e) =>
                                setFormData({ ...formData, valid_to: e.target.value })
                              }
                              required
                              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                            />
                          </div>

                          <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                            <textarea
                              placeholder="Describe your offer, terms & conditions..."
                              value={formData.description || ''}
                              onChange={(e) =>
                                setFormData({ ...formData, description: e.target.value })
                              }
                              rows="3"
                              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                            />
                          </div>

                          {/* Image Upload Section */}
                          <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-3">Update Offer Banner</label>
                            <div className="border-2 border-dashed border-blue-300 rounded-lg p-6 text-center bg-blue-50 hover:bg-blue-100 transition-colors">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleOfferImageChange}
                                className="hidden"
                                id="edit-offer-image-input"
                              />
                              <label htmlFor="edit-offer-image-input" className="cursor-pointer">
                                {offerPreview ? (
                                  <div className="space-y-3">
                                    <img src={offerPreview} alt="Preview" className="h-40 mx-auto rounded-lg object-cover shadow-md" />
                                    <p className="text-sm text-gray-600">Click to change banner</p>
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    <p className="text-3xl">🎨</p>
                                    <p className="text-gray-700 font-medium">Click or drag banner image here</p>
                                    <p className="text-xs text-gray-500">PNG, JPG up to 5MB</p>
                                  </div>
                                )}
                              </label>
                            </div>
                          </div>

                          <div className="flex gap-3 pt-4 border-t border-gray-200">
                            <button
                              type="submit"
                              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 font-bold transition-all"
                            >
                              Update Offer
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowEditOffer(false)
                                setEditingOffer(null)
                                setFormData({})
                                setOfferImage(null)
                                setOfferPreview(null)
                              }}
                              className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-bold transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {offers.length === 0 ? (
                      <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-200">
                        <p className="text-xl text-gray-600">🎁 No active offers</p>
                        <p className="text-gray-500 mt-2">Click "Create Offer" to attract more customers</p>
                      </div>
                    ) : (
                      <div className="grid gap-6">
                        {offers.map((offer) => (
                          <div
                            key={offer.id}
                            className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all border-l-4 border-purple-500"
                          >
                            <div className="p-6">
                              <div className="flex justify-between items-start mb-4">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <h4 className="text-2xl font-bold text-gray-900">{offer.title}</h4>
                                    <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-bold">ACTIVE</span>
                                  </div>
                                  <p className="text-gray-700 mb-3">{offer.description}</p>
                                  <div className="flex flex-wrap gap-4 text-sm">
                                    <span className="text-gray-600">📅 From: {new Date(offer.valid_from).toLocaleDateString()}</span>
                                    <span className="text-gray-600">📅 To: {new Date(offer.valid_to).toLocaleDateString()}</span>
                                  </div>
                                </div>
                                <div className="ml-4 flex gap-2">
                                  <button
                                    onClick={() => handleEditOffer(offer)}
                                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 font-semibold transition-colors"
                                  >
                                    ✏️ Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteOffer(offer.id)}
                                    className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-semibold transition-colors"
                                  >
                                    🗑️ Delete
                                  </button>
                                </div>
                              </div>
                              {offer.image && (
                                <img src={offer.image} alt={offer.title} className="w-full h-32 object-cover rounded-lg mt-4" />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Orders Tab */}
                {activeTab === 'orders' && (
                  <div>
                    <h2 className="text-2xl font-bold mb-6">Order Management</h2>
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Filter by Status
                      </label>
                      <select
                        value={orderStatusFilter}
                        onChange={(e) => setOrderStatusFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg"
                      >
                        <option value="">All Orders</option>
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="preparing">Preparing</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>

                    {orders.length === 0 ? (
                      <p className="text-gray-600">No orders found</p>
                    ) : (
                      <div className="grid gap-4">
                        {orders.map((order) => (
                          <div
                            key={order.id}
                            className="bg-white rounded-lg shadow p-4"
                          >
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <h4 className="text-lg font-bold text-gray-900">
                                  Order #{order.id}
                                </h4>
                                <p className="text-sm text-gray-600 mt-1">
                                  Customer: {order.user_id} | Total: ₹
                                  {parseFloat(order.total_price).toFixed(2)}
                                </p>
                                <p className="text-sm text-gray-600">
                                  Date: {new Date(order.created_at).toLocaleDateString()}
                                </p>
                              </div>
                              <span
                                className={`px-3 py-1 rounded-full text-sm font-medium ${
                                  order.status === 'delivered'
                                    ? 'bg-green-100 text-green-800'
                                    : order.status === 'cancelled'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}
                              >
                                {order.status}
                              </span>
                            </div>

                            {['pending', 'confirmed', 'preparing'].includes(
                              order.status
                            ) && (
                              <div className="flex gap-2">
                                {order.status === 'pending' && (
                                  <button
                                    onClick={() =>
                                      handleUpdateOrderStatus(order.id, 'confirmed')
                                    }
                                    className="btn-primary text-sm"
                                  >
                                    Confirm
                                  </button>
                                )}
                                {order.status === 'confirmed' && (
                                  <button
                                    onClick={() =>
                                      handleUpdateOrderStatus(order.id, 'preparing')
                                    }
                                    className="btn-primary text-sm"
                                  >
                                    Start Preparing
                                  </button>
                                )}
                                {order.status === 'preparing' && (
                                  <button
                                    onClick={() =>
                                      handleUpdateOrderStatus(order.id, 'delivered')
                                    }
                                    className="btn-primary text-sm"
                                  >
                                    Mark Delivered
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Messages Tab */}
                {activeTab === 'messages' && (
                  <div>
                    <h2 className="text-2xl font-bold mb-6">Customer Messages</h2>
                    {messages.length === 0 ? (
                      <p className="text-gray-600">No messages yet</p>
                    ) : (
                      <div className="grid gap-4">
                        {messages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`bg-white rounded-lg shadow p-4 border-l-4 ${
                              msg.sender_id === user?.id ? 'border-orange-500' : 'border-blue-500'
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="text-sm font-semibold text-gray-600">
                                  {msg.sender_id === user?.id ? '🍽️ You (Owner)' : '👤 Customer #' + msg.sender_id}
                                </p>
                                <p className="text-gray-900 mt-2 p-2 bg-gray-50 rounded">{msg.message}</p>
                              </div>
                              <span className="text-xs text-gray-500 ml-4 whitespace-nowrap">
                                {new Date(msg.timestamp).toLocaleString()}
                              </span>
                            </div>
                            
                            {/* Reply Section */}
                            {msg.sender_id !== user?.id && (
                              <>
                                {replyingToMessage === msg.id ? (
                                  <div className="mt-3 pt-3 border-t">
                                    <textarea
                                      value={replyText}
                                      onChange={(e) => setReplyText(e.target.value)}
                                      placeholder="Type your reply..."
                                      rows="3"
                                      className="w-full border border-gray-300 rounded p-2 text-sm focus:outline-none focus:border-orange-500"
                                    />
                                    <div className="flex gap-2 mt-2">
                                      <button
                                        onClick={() => handleReplyMessage(msg)}
                                        className="btn-primary px-3 py-1 text-sm"
                                      >
                                        Send Reply
                                      </button>
                                      <button
                                        onClick={() => {
                                          setReplyingToMessage(null)
                                          setReplyText('')
                                        }}
                                        className="btn-secondary px-3 py-1 text-sm"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => setReplyingToMessage(msg.id)}
                                    className="mt-3 text-sm text-orange-500 hover:text-orange-600 font-medium"
                                  >
                                    💬 Reply
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
