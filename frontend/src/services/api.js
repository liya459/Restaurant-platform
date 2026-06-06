import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  // Do not force Content-Type globally; allow requests to set it per-call (FormData needs multipart)
})

// Add auth token if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
    try {
      const preview = token.substring ? token.substring(0, 20) + '...' : '<token>'
      console.log('[API Request] Token attached to request:', config.url, { tokenPreview: preview })
    } catch (e) {
      console.log('[API Request] Token attached to request:', config.url)
    }
  } else {
    console.warn('[API Request] NO TOKEN FOUND - making unauthenticated request to:', config.url)
  }
  return config
}, (error) => Promise.reject(error))

// Utility function to clear auth (localized to avoid Zustand import cycles)
function clearAuth() {
  console.log('[API] Clearing authentication tokens')
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
}

// Handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    console.error('[API] Interceptor caught error for request:', originalRequest?.url, 'status:', error.response?.status)
    // Avoid handling token refresh for token endpoints themselves
    const isAuthEndpoint = originalRequest && originalRequest.url && originalRequest.url.includes('/token')

    // Queue to hold requests while refresh is in progress
    if (!api._refreshQueue) api._refreshQueue = []
    if (typeof api._isRefreshing === 'undefined') api._isRefreshing = false

    const processQueue = (err, token = null) => {
      api._refreshQueue.forEach(({ resolve, reject }) => {
        if (err) reject(err)
        else resolve(token)
      })
      api._refreshQueue = []
    }

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true
      console.error(`[401 Error] Endpoint: ${originalRequest.url} | Method: ${originalRequest.method} | Error detail:`, error.response?.data)
      try {
        console.error('[API] Error details:', {
          url: originalRequest.url,
          method: originalRequest.method,
          status: error.response?.status,
          data: error.response?.data,
          headers: error.response?.headers,
        })
      } catch (e) {}

      const refreshToken = localStorage.getItem('refresh_token')
      if (!refreshToken) {
        console.error('[401] No refresh token in storage — cannot refresh. Clearing auth and redirecting.', { url: originalRequest.url })
        clearAuth()
        if (!window.location.pathname.includes('/login')) {
          console.log('[401] Redirecting to /login?expired=true')
          window.location.href = '/login?expired=true'
        }
        return Promise.reject(error)
      }

      console.log('[401] Attempting to refresh token with refresh_token')

      if (api._isRefreshing) {
        // Refresh already in progress — queue this request
        return new Promise((resolve, reject) => {
          api._refreshQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return api(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      api._isRefreshing = true
      try {
        const resp = await axios.post(`${API_BASE_URL}/token/refresh/`, { refresh: refreshToken })
        if (resp.data?.access) {
          console.log('[API] Token refreshed successfully')
          localStorage.setItem('access_token', resp.data.access)
          processQueue(null, resp.data.access)
          originalRequest.headers.Authorization = `Bearer ${resp.data.access}`
          return api(originalRequest)
        }
        // No access returned — treat as failure
        throw new Error('No access token in refresh response')
      } catch (err) {
        console.error('[API] Token refresh failed:', err)
        try {
          console.error('[API] Refresh error response:', err?.response?.status, err?.response?.data)
        } catch (e) {}
        processQueue(err, null)
        console.warn('[API] Refresh failed — clearing auth and redirecting', { url: originalRequest.url })
        clearAuth()
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login?expired=true'
        }
        return Promise.reject(error)
      } finally {
        api._isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export const restaurantAPI = {
  listRestaurants: (lat, lon, radiusKm = 5) => {
    const params = {}
    if (lat && lon) {
      params.lat = lat
      params.lon = lon
      params.radius_km = radiusKm
    }
    return api.get('/restaurants/', { params })
  },
  getRestaurantDetail: (restaurantId) => api.get(`/restaurants/${restaurantId}/`),
  verifyRestaurant: (id) => api.post(`/restaurants/${id}/verify/`),
}

export const menuAPI = {
  getMenuByRestaurant: (restaurantId) => api.get(`/menu/${restaurantId}/`),
  createMenuItem: (data) => api.post('/menu/item/', data),
  updateMenuItem: (id, data) => api.put(`/menu/item/${id}/`, data),
  deleteMenuItem: (id) => api.delete(`/menu/item/${id}/`),
  likeMenuItem: (id) => api.post(`/like/${id}/`),
}

export const recommendationAPI = {
  getFoodRecommendations: () => api.get('/food/recommendations/'),
  getPaymentRecommendation: (total) => api.get('/payment/recommendation/', { params: { total } }),
}

export const orderAPI = {
  listOrders: () => api.get('/order/'),
  createOrder: (data) => api.post('/order/', data),
  cancelOrder: (orderId) => api.post(`/order/${orderId}/cancel/`),
  getOrder: (orderId) => api.get(`/order/${orderId}/`),
}

export const paymentAPI = {
  createPayment: (data) => api.post('/payment/create/', data),
}

export const offerAPI = {
  listOffers: () => api.get('/offers/'),
  getActiveOffers: () => api.get('/offers/active/'),
  createOffer: (data) => api.post('/offers/', data),
}

export const chatAPI = {
  listMessages: () => api.get('/chat/'),
  sendMessage: (data) => api.post('/chat/', data),
  getRooms: () => api.get('/rooms/'),
  createRoom: (data) => api.post('/rooms/', data),
  getRoomMessages: (roomId) => api.get(`/rooms/${roomId}/messages/`),
  sendRoomMessage: (roomId, data) => api.post(`/rooms/${roomId}/messages/`, data),
  // Restaurant-specific chat
  getRestaurantMessages: (restaurantId) => api.get(`/chat/restaurant/${restaurantId}/`),
  sendRestaurantMessage: (restaurantId, data) => api.post(`/chat/restaurant/${restaurantId}/`, data),
}

export const authAPI = {
  login: (username, password) =>
    api.post('/token/', { username, password }),
  refreshToken: (refreshToken) =>
    api.post('/token/refresh/', { refresh: refreshToken }),
  register: (data) =>
    api.post('/register/', data),
  getProfile: (params = {}) =>
    api.get('/profile/', { params }),
  updateProfile: (data) =>
    api.put('/profile/', data),
}

// ============ ADMIN API ============
export const adminAPI = {
  listRestaurants: () => api.get('/admin/restaurants/'),
  verifyRestaurant: (restaurantId, verified) =>
    api.patch(`/admin/restaurants/${restaurantId}/verify/`, { verified }),
  getMenu: (restaurantId = null) => {
    const params = {}
    if (restaurantId) params.restaurant_id = restaurantId
    return api.get('/admin/menu/', { params })
  },
  getOrders: (restaurantId = null, statusFilter = null) => {
    const params = {}
    if (restaurantId) params.restaurant_id = restaurantId
    if (statusFilter) params.status = statusFilter
    return api.get('/admin/orders/', { params })
  },
  getComplaints: (statusFilter = 'open') =>
    api.get('/admin/complaints/', { params: { status: statusFilter } }),
  updateComplaintStatus: (complaintId, status) =>
    api.patch(`/admin/complaints/${complaintId}/`, { status }),
  getReviews: () => api.get('/admin/reviews/'),
}

// ============ RESTAURANT OWNER API ============
export const ownerAPI = {
  // Menu Management
  getMenu: (restaurantId) => api.get(`/owner/${restaurantId}/menu/`),
  createMenuItem: (restaurantId, data) =>
    api.post(`/owner/${restaurantId}/menu/`, data),
  updateMenuItem: (restaurantId, itemId, data) =>
    api.put(`/owner/${restaurantId}/menu/${itemId}/`, data),
  deleteMenuItem: (restaurantId, itemId) =>
    api.delete(`/owner/${restaurantId}/menu/${itemId}/`),

  // Offer Management
  getOffers: (restaurantId) => api.get(`/owner/${restaurantId}/offers/`),
  createOffer: (restaurantId, data) =>
    api.post(`/owner/${restaurantId}/offers/`, data),
  updateOffer: (restaurantId, offerId, data) =>
    api.put(`/owner/${restaurantId}/offers/${offerId}/`, data),
  deleteOffer: (restaurantId, offerId) =>
    api.delete(`/owner/${restaurantId}/offers/${offerId}/`),

  // Order Tracking
  getOrders: (restaurantId, statusFilter = null) => {
    const params = {}
    if (statusFilter) params.status = statusFilter
    return api.get(`/owner/${restaurantId}/orders/`, { params })
  },
  updateOrderStatus: (restaurantId, orderId, status) =>
    api.patch(`/owner/${restaurantId}/orders/${orderId}/`, { status }),

  // Customer Messages
  getMessages: (restaurantId) =>
    api.get(`/owner/${restaurantId}/messages/`),
  replyToMessage: (restaurantId, data) =>
    api.post(`/owner/${restaurantId}/messages/`, data),
  // Owner registration
  registerOwner: (data) => api.post('/owner/register/', data),
  
  // Get owner's restaurant
  getOwnedRestaurants: () => api.get('/owner/restaurants/'),
  getRestaurant: (restaurantId) => api.get(`/owner/${restaurantId}/`),
}

export default api