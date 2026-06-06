import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom'
import {
  HomePage,
  MenuPage,
  CartPage,
  PaymentPage,
  RecommendationsPage,
  ChatPage,
  LoginPage,
  RegisterPage,
  UserProfilePage,
  AdminDashboard,
  OwnerDashboard,
  OwnerRegisterPage,
} from './pages'
import { useCartStore, useUIStore, useAuthStore } from './store'
import { authAPI } from './services/api'
import Navbar from './components/Navbar'
import CartDrawer from './components/CartDrawer'

// Protected Route Component
function ProtectedRoute({ children }) {
  const { accessToken } = useAuthStore()
  const stored = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null
  const hasToken = accessToken || stored
  return hasToken ? children : <Navigate to="/login" replace />
}

function App() {
  const { items } = useCartStore()
  const { toast } = useUIStore()
  const { accessToken, logout, setTokens } = useAuthStore()

  const [cartOpen, setCartOpen] = React.useState(false)

  // Sync auth store with localStorage on mount and listen to storage changes
  useEffect(() => {
    console.log('[App] Mounting auth sync effect')
    
    // On mount, ensure store matches localStorage
    const storedAccessToken = localStorage.getItem('access_token')
    const storedRefreshToken = localStorage.getItem('refresh_token')
    
    if (storedAccessToken && storedRefreshToken && !accessToken) {
      console.log('[App] Restoring tokens from localStorage')
      setTokens(storedAccessToken, storedRefreshToken)
      // Try to fetch profile to populate `user` for Navbar and other components
      ;(async () => {
        try {
          console.log('[App] Fetching profile after token restore')
          const res = await authAPI.getProfile()
          if (res?.data?.user) {
            setTokens(storedAccessToken, storedRefreshToken) // ensure tokens in store
            useAuthStore.getState().setUser(res.data.user)
            console.log('[App] Restored user from profile:', res.data.user)
          }
        } catch (err) {
          console.warn('[App] Failed to fetch profile after token restore', err)
        }
      })()
    }
    
    // Listen to storage changes (e.g., from another tab or the API interceptor)
    const handleStorageChange = (e) => {
      if (e.key === 'access_token' || e.key === 'refresh_token') {
        const newAccessToken = localStorage.getItem('access_token')
        const newRefreshToken = localStorage.getItem('refresh_token')
        console.log('[App] Storage change detected:', { key: e.key, hasAccessToken: !!newAccessToken, hasRefreshToken: !!newRefreshToken })
        
        // If tokens were cleared, ensure store reflects it
        if (!newAccessToken && !newRefreshToken && accessToken) {
          console.log('[App] Tokens were cleared - invoking logout')
          logout()
        }
        // If tokens were added/restored in storage (e.g., after login in another tab), restore into store and fetch profile
        if (newAccessToken && newRefreshToken && !accessToken) {
          console.log('[App] Tokens appeared in storage - restoring into store and fetching profile')
          setTokens(newAccessToken, newRefreshToken)
          ;(async () => {
            try {
              const res = await authAPI.getProfile()
              if (res?.data?.user) {
                useAuthStore.getState().setUser(res.data.user)
                console.log('[App] Set user from storage-change profile fetch')
              }
            } catch (e) {
              console.warn('[App] Failed profile fetch after storage change', e)
            }
          })()
        }
      }
    }
    
    window.addEventListener('storage', handleStorageChange)
    // Wrap localStorage.setItem/removeItem to log when auth tokens change in this tab
    const originalSet = localStorage.setItem.bind(localStorage)
    const originalRemove = localStorage.removeItem.bind(localStorage)
    localStorage.setItem = (k, v) => {
      if (k === 'access_token' || k === 'refresh_token') {
        console.log('[App] localStorage.setItem called for', k, { preview: typeof v === 'string' ? v.substring(0, 20) + '...' : v })
        try { console.trace('[App] setItem trace') } catch (e) {}
      }
      return originalSet(k, v)
    }
    localStorage.removeItem = (k) => {
      if (k === 'access_token' || k === 'refresh_token') {
        console.log('[App] localStorage.removeItem called for', k)
        try { console.trace('[App] removeItem trace') } catch (e) {}
      }
      return originalRemove(k)
    }

    return () => window.removeEventListener('storage', handleStorageChange)
  }, [accessToken, setTokens, logout])

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="min-h-screen bg-mutedBg">
        <Navbar user={useAuthStore((s) => s.user)} onOpenCart={() => setCartOpen(true)} />

        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

        {/* Main Content */}
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/menu/:restaurantId" element={<MenuPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/owner" element={<ProtectedRoute><OwnerDashboard /></ProtectedRoute>} />
            <Route path="/owner-dashboard" element={<ProtectedRoute><OwnerDashboard /></ProtectedRoute>} />
            <Route path="/owner/register" element={<OwnerRegisterPage />} />
            <Route path="/payment" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
            <Route path="/recommendations" element={<RecommendationsPage />} />
            <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/profile" element={<ProtectedRoute><UserProfilePage /></ProtectedRoute>} />
          </Routes>
        </main>

        {/* Toast Notification */}
        {toast && (
          <div className={`toast ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`}>
            {toast.message}
          </div>
        )}

        {/* Footer */}
        <footer className="surface-plate text-neutral900 py-8 mt-12">
          <div className="container text-center">
            <p>&copy; 2024 Liya Bites. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </Router>
  )
}

export default App
