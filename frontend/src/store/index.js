import { create } from 'zustand'

export const useAuthStore = create((set) => ({
  user: null,
  accessToken: (() => {
    const token = localStorage.getItem('access_token')
    if (token) console.log('[Auth Store] Initialized with existing access token from localStorage')
    return token
  })(),
  refreshToken: (() => {
    const token = localStorage.getItem('refresh_token')
    if (token) console.log('[Auth Store] Initialized with existing refresh token from localStorage')
    return token
  })(),
  
  setUser: (user) => {
    console.log('[Auth Store] setUser called with:', user)
    set({ user })
  },
  setTokens: (access, refresh) => {
    console.log('[Auth Store] setTokens called - saving to localStorage and state')
    localStorage.setItem('access_token', access)
    localStorage.setItem('refresh_token', refresh)
    console.log('[Auth Store] Tokens saved. Verifying localStorage:', {
      access: localStorage.getItem('access_token')?.substring(0, 20) + '...',
      refresh: localStorage.getItem('refresh_token')?.substring(0, 20) + '...',
    })
    set({ accessToken: access, refreshToken: refresh })
  },
  logout: () => {
    console.log('[Auth Store] logout() called - clearing localStorage and state')
    try {
      // helpful stack trace to see who triggered logout
      console.trace('[Auth Store] logout() trace')
    } catch (e) {}
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    set({ user: null, accessToken: null, refreshToken: null })
  },
}))

export const useCartStore = create((set) => ({
  items: [],
  restaurant: null,
  
  addItem: (item, qty = 1, portion = 'full') => set((state) => {
    const existing = state.items.find((i) => i.id === item.id && i.portion === portion)
    if (existing) {
      return {
        items: state.items.map((i) =>
          i.id === item.id && i.portion === portion ? { ...i, qty: i.qty + qty } : i
        ),
      }
    }
    return { items: [...state.items, { ...item, qty, portion }] }
  }),
  
  removeItem: (itemId, portion) => set((state) => ({
    items: state.items.filter((i) => !(i.id === itemId && i.portion === portion)),
  })),
  
  updateQuantity: (itemId, portion, qty) => set((state) => {
    // Validate and clamp quantity
    const parsed = parseInt(qty, 10)
    const validQty = Number.isNaN(parsed) ? 0 : parsed
    if (validQty <= 0) {
      return { items: state.items.filter((i) => !(i.id === itemId && i.portion === portion)) }
    }
    const clamped = Math.min(Math.max(validQty, 1), 100)
    return {
      items: state.items.map((i) =>
        i.id === itemId && i.portion === portion ? { ...i, qty: clamped } : i
      ),
    }
  }),
  
  setRestaurant: (restaurant) => set({ restaurant }),
  
  clearCart: () => set({ items: [], restaurant: null }),
  
  getTotalPrice: () => 0, // calculated in component
}))

export const useUIStore = create((set) => ({
  loading: false,
  toast: null,
  
  setLoading: (loading) => set({ loading }),
  showToast: (message, type = 'success') => {
    set({ toast: { message, type } })
    setTimeout(() => set({ toast: null }), 3000)
  },
}))

export const useLocationStore = create((set) => ({
  latitude: null,
  longitude: null,
  
  setLocation: (lat, lon) => set({ latitude: lat, longitude: lon }),
}))
