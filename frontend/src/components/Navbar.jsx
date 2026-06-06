import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from './Button'
import { useLocationStore, useUIStore, useCartStore } from '../store'
import { restaurantAPI } from '../services/api'
import { authAPI } from '../services/api'
import { useAuthStore } from '../store'

export default function Navbar({ user, onOpenCart = () => {} }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { latitude, longitude } = useLocationStore()
  const { showToast } = useUIStore()
  const { items } = useCartStore()

  const storedUser = useAuthStore((s) => s.user)
  const setUser = useAuthStore((s) => s.setUser)

  // If the store doesn't have user but tokens exist, attempt to fetch profile
  useEffect(() => {
    let mounted = true
    const tryRestoreUser = async () => {
      const access = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null
      if (!storedUser && access) {
        try {
          const res = await authAPI.getProfile()
          if (mounted && res?.data?.user) {
            setUser(res.data.user)
          }
        } catch (err) {
          // ignore — not authenticated or other error
        }
      }
    }
    tryRestoreUser()
    return () => { mounted = false }
  }, [storedUser, setUser])

  const goToNearestMenu = async () => {
    // legacy: kept for compatibility but we now open a chooser instead
    if (!latitude || !longitude) {
      showToast('Location not available. Please allow location or set manually.', 'error')
      return
    }
    try {
      const res = await restaurantAPI.listRestaurants(latitude, longitude, 20)
      const list = res.data || []
      if (list.length === 0) {
        showToast('No restaurants found near your location', 'error')
        return
      }
      const first = list[0]
      navigate(`/menu/${first.id}`)
    } catch (err) {
      console.error('Failed to fetch nearby restaurants', err)
      showToast('Failed to open nearest menu', 'error')
    }
  }

  const [menuOpen, setMenuOpen] = useState(false)
  const [nearbyRestaurants, setNearbyRestaurants] = useState([])
  const [menuLoading, setMenuLoading] = useState(false)

  const toggleMenuDropdown = async () => {
    const next = !menuOpen
    setMenuOpen(next)
    if (next) {
      if (!latitude || !longitude) {
        showToast('Location not available. Please allow location or set manually.', 'error')
        setNearbyRestaurants([])
        return
      }
      setMenuLoading(true)
      try {
        const res = await restaurantAPI.listRestaurants(latitude, longitude, 20)
        setNearbyRestaurants(res.data || [])
      } catch (err) {
        console.error('Failed to load nearby restaurants', err)
        showToast('Failed to load nearby restaurants', 'error')
        setNearbyRestaurants([])
      } finally {
        setMenuLoading(false)
      }
    }
  }

  return (
    <header className="w-full sticky top-0 z-40 bg-primaryDark text-white shadow-md">
      <div className="container flex items-center justify-between py-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-primaryDark flex items-center justify-center text-white font-bold">🍽️</div>
          <div>
            <div className="text-lg font-extrabold">Liya Bites</div>
            <div className="text-xs -mt-1 text-white/80">Delicious, delivered</div>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-6 relative">
          <a href="/" className="text-white/90 hover:text-white">Home</a>
          <button type="button" onClick={toggleMenuDropdown} className="text-white/90 hover:text-white">Menu</button>
          <a href="/recommendations" className="text-white/90 hover:text-white">Offers</a>
          <a href="/reservations" className="text-white/90 hover:text-white">Reservations</a>

          {menuOpen && (
            <div className="absolute top-full mt-2 right-0 w-80 bg-white rounded-lg shadow-lg p-3 z-50">
              <div className="flex items-center justify-between mb-2">
                <div className="font-semibold">Nearby Restaurants</div>
                <button onClick={() => setMenuOpen(false)} className="text-sm text-neutral500">Close</button>
              </div>
              {menuLoading ? (
                <div className="text-sm text-neutral700">Loading...</div>
              ) : nearbyRestaurants.length === 0 ? (
                <div className="text-sm text-neutral700">No nearby restaurants</div>
              ) : (
                <ul className="space-y-2 max-h-64 overflow-auto">
                  {nearbyRestaurants.map((r) => (
                    <li key={r.id} className="flex items-center justify-between p-2 rounded hover:bg-gray-50">
                      <div className="text-black">
                        <div className="font-medium text-sm text-black">{r.name}</div>
                        <div className="text-xs text-neutral700">{(r.distance_km || '').toFixed ? `${(r.distance_km||0).toFixed(2)} km` : ''}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => { setMenuOpen(false); navigate(`/menu/${r.id}`) }} className="px-3 py-1 text-sm rounded bg-gradient-to-r from-primary to-accentAlt text-white">View Menu</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <button 
            aria-label="Open cart" 
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              console.log('Cart button clicked, items:', items.length)
              onOpenCart()
            }} 
            className="relative cursor-pointer hover:opacity-80 transition-opacity z-30"
          >
            <div className="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center text-white text-lg">🛒</div>
            <span className="absolute -top-1 -right-1 bg-gradient-to-r from-primary to-accentAlt text-white rounded-full text-xs px-2">{items.length}</span>
          </button>

          <div className="hidden md:flex md:items-center">
            {(user || storedUser) ? (
              <a href="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity" title={`${(user || storedUser).username}`}>
                <img src={(user || storedUser).profile_image || '/avatar-placeholder.svg'} alt="avatar" className="h-8 w-8 rounded-full object-cover" />
                <span className="text-sm text-white">{(user || storedUser).username}</span>
              </a>
            ) : (
              <a href="/login"><Button variant="ghost">Sign in</Button></a>
            )}
          </div>

          <button type="button" className="md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Open menu">
            ☰
          </button>
        </div>
      </div>
    </header>
  )
}
