import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import FocusTrap from 'focus-trap-react'
import { authAPI, orderAPI } from '../services/api'
import { useAuthStore, useUIStore } from '../store'

export const UserProfilePage = () => {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editData, setEditData] = useState({})
  const [editLoading, setEditLoading] = useState(false)
  const [profileImagePreview, setProfileImagePreview] = useState(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [profileImageFile, setProfileImageFile] = useState(null)
  
  // Filter and search state
  const [statusFilter, setStatusFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [filteredOrders, setFilteredOrders] = useState([])
  
  const navigate = useNavigate()
  const { logout, accessToken, setTokens } = useAuthStore()
  const { showToast } = useUIStore()
  const modalRef = useRef(null)
  const prevFocusedRef = useRef(null)

  useEffect(() => {
    if (showEditModal) {
      prevFocusedRef.current = document.activeElement
    } else {
      try {
        if (prevFocusedRef.current) prevFocusedRef.current.focus()
      } catch (err) {}
    }
  }, [showEditModal])

  useEffect(() => {
    const storedAccess = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null
    const storedRefresh = typeof window !== 'undefined' ? localStorage.getItem('refresh_token') : null
    console.log('[UserProfilePage] Mount - accessToken (store):', !!accessToken, 'storedAccess:', !!storedAccess)

    // If the store is not hydrated but tokens exist in localStorage, restore them into the store
    if (!accessToken && storedAccess && storedRefresh) {
      try {
        console.log('[UserProfilePage] Restoring tokens from localStorage into store before fetching profile')
        setTokens(storedAccess, storedRefresh)
      } catch (e) {
        console.warn('[UserProfilePage] Failed to restore tokens into store', e)
      }
    }

    if (!accessToken && !storedAccess) {
      console.log('[UserProfilePage] No token found; redirecting to login')
      navigate('/login')
      return
    }

    const fetchProfile = async () => {
      console.log('[UserProfilePage] Fetching profile - calling authAPI.getProfile()')
      try {
        const res = await authAPI.getProfile()
        console.log('[UserProfilePage] Profile fetch success:', res?.data)
        setProfile(res.data)
        setEditData({
          email: res.data.user.email,
          phone: res.data.user.phone || '',
          first_name: res.data.user.first_name || '',
          last_name: res.data.user.last_name || '',
          profile_image: res.data.user.profile_image || '',
        })
        setProfileImagePreview(res.data.user.profile_image)
        setFilteredOrders(res.data.orders)
      } catch (error) {
        showToast('Failed to fetch profile', 'error')
        if (error.response?.status === 401) {
          logout()
          navigate('/login')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [accessToken])
  

  // Apply filters whenever filter state changes
  useEffect(() => {
    if (!profile) return
    
    let filtered = [...profile.orders]
    
    if (statusFilter) {
      filtered = filtered.filter((order) => order.status === statusFilter)
    }
    
    if (searchQuery) {
      filtered = filtered.filter((order) =>
        order.id.toString().includes(searchQuery) ||
        order.restaurant.toString().includes(searchQuery)
      )
    }
    
    if (fromDate) {
      filtered = filtered.filter((order) =>
        new Date(order.created_at) >= new Date(fromDate)
      )
    }
    
    if (toDate) {
      const toDateEnd = new Date(toDate)
      toDateEnd.setHours(23, 59, 59, 999)
      filtered = filtered.filter((order) =>
        new Date(order.created_at) <= toDateEnd
      )
    }
    
    setFilteredOrders(filtered)
  }, [statusFilter, searchQuery, fromDate, toDate, profile])

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file', 'error')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('Image size must be less than 5MB', 'error')
      return
    }

    // keep the File object for upload, but show a base64 preview
    setProfileImageFile(file)
    const reader = new FileReader()
    reader.onload = (event) => {
      const base64String = event.target?.result
      setProfileImagePreview(base64String)
    }
    reader.readAsDataURL(file)
  }

  const handleEditProfile = async (e) => {
    e.preventDefault()
    setEditLoading(true)
    try {
      // If user selected a file, send multipart/form-data
      let res
      if (profileImageFile) {
        const fd = new FormData()
        fd.append('email', editData.email || '')
        fd.append('phone', editData.phone || '')
        fd.append('first_name', editData.first_name || '')
        fd.append('last_name', editData.last_name || '')
        fd.append('profile_image', profileImageFile)
        res = await authAPI.updateProfile(fd)
      } else {
        res = await authAPI.updateProfile(editData)
      }
      setProfile((prev) => ({
        ...prev,
        user: res.data,
      }))
      setProfileImagePreview(res.data.profile_image)
      setShowEditModal(false)
      showToast('Profile updated successfully!', 'success')
    } catch (error) {
      showToast('Failed to update profile', 'error')
    } finally {
      setEditLoading(false)
    }
  }

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return
    }
    
    try {
      const res = await orderAPI.cancelOrder(orderId)
      setProfile((prev) => ({
        ...prev,
        orders: prev.orders.map((order) =>
          order.id === orderId ? res.data : order
        ),
      }))
      showToast('Order cancelled successfully!', 'success')
    } catch (error) {
      showToast('Failed to cancel order', 'error')
    }
  }

  const handleLogout = () => {
    logout()
    showToast('Logged out successfully', 'success')
    navigate('/login')
  }

  if (loading) {
    return <div className="container py-8">Loading profile...</div>
  }

  if (!profile) {
    return <div className="container py-8">Failed to load profile</div>
  }

  const { user, orders } = profile

  return (
    <div className="container py-8">
      <div className="max-w-6xl mx-auto">
        {/* Profile Card */}
        <div className="card mb-8">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-start gap-6">
              <div className="relative">
                {profileImagePreview ? (
                  <img
                    src={profileImagePreview}
                    alt={user.username}
                    className="w-24 h-24 rounded-full object-cover border-4 border-orange-300"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gray-300 flex items-center justify-center border-4 border-gray-200">
                    <span className="text-3xl">👤</span>
                  </div>
                )}
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">
                  {user.first_name || user.username}
                </h1>
                <p className="text-gray-600">@{user.username}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowEditModal(true)}
                className="btn btn-primary"
              >
                Edit Profile
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-secondary"
              >
                Logout
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t pt-6">
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="text-lg font-medium">📧 {user.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Phone</p>
              <p className="text-lg font-medium">📱 {user.phone || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Full Name</p>
              <p className="text-lg font-medium">
                {user.first_name && user.last_name
                  ? `${user.first_name} ${user.last_name}`
                  : 'Not provided'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">User ID</p>
              <p className="text-lg font-medium">{user.id}</p>
            </div>
          </div>
        </div>

        {/* Edit Profile Modal */}
        {showEditModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowEditModal(false)}>
            {/* Focus trap for accessibility */}
            <FocusTrap focusTrapOptions={{ escapeDeactivates: true }}>
              <div ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="edit-profile-title" className="card w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <h2 id="edit-profile-title" className="text-2xl font-bold mb-4">Edit Profile</h2>
                <form onSubmit={handleEditProfile} className="space-y-4">
                {/* Profile Image Upload */}
                <div>
                  <label className="block text-sm font-medium mb-2">Profile Image 📷</label>
                  <div className="flex gap-4 items-start">
                    <div className="flex-shrink-0">
                      {profileImagePreview ? (
                        <img
                          src={profileImagePreview}
                          alt="Preview"
                          className="w-20 h-20 rounded-full object-cover border-2 border-orange-300"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center border-2 border-gray-300">
                          <span className="text-2xl">📸</span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <label className="block">
                        <span className="sr-only">Choose profile image</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="block w-full text-sm text-gray-500
                            file:mr-4 file:py-2 file:px-4
                            file:rounded-lg file:border-0
                            file:text-sm file:font-semibold
                            file:bg-orange-50 file:text-orange-700
                            hover:file:bg-orange-100"
                        />
                      </label>
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">First Name</label>
                  <input
                    type="text"
                    value={editData.first_name}
                    onChange={(e) =>
                      setEditData((prev) => ({ ...prev, first_name: e.target.value }))
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Last Name</label>
                  <input
                    type="text"
                    value={editData.last_name}
                    onChange={(e) =>
                      setEditData((prev) => ({ ...prev, last_name: e.target.value }))
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    value={editData.email}
                    onChange={(e) =>
                      setEditData((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input
                    type="tel"
                    value={editData.phone}
                    onChange={(e) =>
                      setEditData((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    placeholder="+91 9876543210"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                  />
                </div>
                  <div className="flex gap-2 pt-4">
                    <button
                      type="submit"
                      disabled={editLoading}
                      className="flex-1 btn-primary disabled:opacity-50"
                    >
                      {editLoading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowEditModal(false)}
                      className="flex-1 btn-secondary focus-ring"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </FocusTrap>
          </div>
        )}

        {/* Orders Section */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-6">📦 Your Orders</h2>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 pb-6 border-b">
            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="preparing">Preparing</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Search Order ID / Restaurant</label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">From Date</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">To Date</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <p className="text-center text-gray-600 py-8">
              {orders.length === 0 ? 'No orders yet. Start ordering!' : 'No orders match your filters.'}
            </p>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div key={order.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="text-sm text-gray-600">Order #{order.id}</p>
                      <p className="text-lg font-bold">₹{parseFloat(order.total_price).toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          order.status === 'delivered'
                            ? 'bg-green-100 text-green-800'
                            : order.status === 'cancelled'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                      {['pending', 'confirmed'].includes(order.status) && (
                        <button
                          type="button"
                          onClick={() => handleCancelOrder(order.id)}
                          className="px-3 py-1 text-xs bg-red-100 text-red-600 rounded hover:bg-red-200"
                        >
                          ✕ Cancel
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    📅 {new Date(order.created_at).toLocaleDateString()} at{' '}
                    {new Date(order.created_at).toLocaleTimeString()}
                  </p>
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-xs text-gray-600">Items: {order.items.length}</p>
                    <div className="text-xs text-gray-600 mt-1">
                      {order.items.slice(0, 2).map((item, idx) => (
                        <p key={idx}>
                          • Menu Item {item.menu_item_id} x {item.qty}
                        </p>
                      ))}
                      {order.items.length > 2 && (
                        <p>• +{order.items.length - 2} more items</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
