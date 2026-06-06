import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { restaurantAPI, menuAPI } from '../services/api'
import { getGeolocation } from '../services/geolocation'
import { RestaurantCard, SortDropdown } from '../components'
import Hero from '../components/Hero'
import { useLocationStore, useUIStore } from '../store'

// Helper to convert address to coordinates using OpenStreetMap Nominatim
const geocodeAddress = async (address) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`,
      { headers: { 'User-Agent': 'LiyaBites' } }
    )
    const data = await response.json()
    if (data && data.length > 0) {
      return { latitude: parseFloat(data[0].lat), longitude: parseFloat(data[0].lon), display_name: data[0].display_name }
    }
    return null
  } catch (err) {
    console.error('Geocoding failed:', err)
    return null
  }
}

// Helper to convert coordinates to place name (reverse geocoding)
const reverseGeocode = async (lat, lon) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
      { headers: { 'User-Agent': 'LiyaBites' } }
    )
    const data = await response.json()
    if (data && data.display_name) {
      return data.display_name
    }
    return null
  } catch (err) {
    console.error('Reverse geocoding failed:', err)
    return null
  }
}

export const HomePage = () => {
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [radiusKm, setRadiusKm] = useState(20)
  const { setLocation, latitude, longitude } = useLocationStore()
  const { showToast } = useUIStore()
  const navigate = useNavigate()
  const listRef = useRef(null)

  useEffect(() => {
    const fetchRestaurants = async () => {
      setLoading(true)
      try {
        const location = await getGeolocation()
        setLocation(location.latitude, location.longitude)
        
        // Reverse geocode to get place name
        const placeName = await reverseGeocode(location.latitude, location.longitude)
        if (placeName) {
          setLocationName(placeName)
        }
        
        const res = await restaurantAPI.listRestaurants(
          location.latitude,
          location.longitude,
          radiusKm
        )
        setRestaurants(res.data)
      } catch (error) {
        showToast('Failed to fetch restaurants', 'error')
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    fetchRestaurants()
  }, [radiusKm])

  // Manual location form handlers
  const [manualMode, setManualMode] = React.useState(false)
  const [manualLat, setManualLat] = React.useState(latitude || '')
  const [manualLon, setManualLon] = React.useState(longitude || '')
  const [addressInput, setAddressInput] = React.useState('')
  const [geocodingLoading, setGeocodingLoading] = React.useState(false)
  const [locationName, setLocationName] = React.useState('')

  const fetchRestaurantsByCoords = async (lat, lon) => {
    setLoading(true)
    try {
      setLocation(lat, lon)
      const res = await restaurantAPI.listRestaurants(lat, lon, radiusKm)
      setRestaurants(res.data)
    } catch (err) {
      showToast('Failed to fetch restaurants for provided location', 'error')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddressSearch = async (e) => {
    e.preventDefault()
    if (!addressInput.trim()) {
      showToast('Please enter an address or place name', 'error')
      return
    }
    setGeocodingLoading(true)
    try {
      const result = await geocodeAddress(addressInput)
      if (result) {
        setManualLat(result.latitude)
        setManualLon(result.longitude)
        setLocationName(result.display_name)
        showToast(`Found: ${result.display_name}`, 'success')
        await fetchRestaurantsByCoords(result.latitude, result.longitude)
        setManualMode(false)
      } else {
        showToast('Location not found. Please try a different address.', 'error')
      }
    } catch (err) {
      showToast('Failed to search location', 'error')
      console.error(err)
    } finally {
      setGeocodingLoading(false)
    }
  }

  const handleSort = (type) => {
    let sorted = [...restaurants]
    if (type === 'distance') {
      sorted.sort((a, b) => (a.distance_km || 0) - (b.distance_km || 0))
    }
    setRestaurants(sorted)
  }

  const handleRestaurantClick = (restaurant) => {
    navigate(`/menu/${restaurant.id}`)
  }

  if (loading) {
    return (
      <div className="container py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card skeleton h-40" />
          ))}
        </div>
      </div>
    )
  }

  const scrollToRestaurants = () => {
    if (listRef.current) {
      listRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      showToast('Restaurant list not available yet', 'error')
    }
  }

  return (
    <div className="container py-8">
      <Hero onPrimary={scrollToRestaurants} onSecondary={() => window.location.href = '/reservations'} />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
        <div>
          <h2 className="text-2xl font-semibold">🍽️ Nearby Restaurants</h2>
          {latitude && longitude && (
            <p className="text-sm text-neutral700 mt-1">
              📍 {locationName || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => { setManualMode(!manualMode); setManualLat(latitude || ''); setManualLon(longitude || '') }} className="px-3 py-1 rounded bg-gray-100 text-sm">{manualMode ? 'Cancel' : 'Set location manually'}</button>
          <div className="text-sm text-neutral700">Radius: <strong>{radiusKm} km</strong></div>
        </div>
      </div>

      {manualMode && (
        <div className="mb-6 bg-white rounded-lg p-4 shadow-sm">
          <h3 className="font-semibold mb-3">Search by Address or Place</h3>
          <form onSubmit={handleAddressSearch} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end mb-4">
            <div className="sm:col-span-2">
              <label className="block text-xs text-neutral700 mb-1">Address or Place Name</label>
              <input
                type="text"
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                placeholder="e.g., Times Square, New York or 5th Avenue, Manhattan"
                className="w-full px-3 py-2 border rounded"
                disabled={geocodingLoading}
              />
            </div>
            <button type="submit" className="px-4 py-2 bg-gradient-to-r from-primary to-accentAlt text-white rounded" disabled={geocodingLoading}>
              {geocodingLoading ? 'Searching...' : 'Search'}
            </button>
          </form>

          <div className="border-t pt-4">
            <h4 className="text-sm font-medium mb-2">Or enter coordinates manually:</h4>
            <form onSubmit={(e) => { e.preventDefault(); if (manualLat && manualLon) fetchRestaurantsByCoords(Number(manualLat), Number(manualLon)) }} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
              <div>
                <label className="block text-xs text-neutral700">Latitude</label>
                <input type="number" step="0.000001" value={manualLat} onChange={(e) => setManualLat(e.target.value)} className="w-full px-3 py-2 border rounded" required />
              </div>
              <div>
                <label className="block text-xs text-neutral700">Longitude</label>
                <input type="number" step="0.000001" value={manualLon} onChange={(e) => setManualLon(e.target.value)} className="w-full px-3 py-2 border rounded" required />
              </div>
              <div className="sm:col-span-2 flex gap-2">
                <button type="submit" className="px-4 py-2 bg-gradient-to-r from-primary to-accentAlt text-white rounded">Use location</button>
                <button type="button" onClick={() => { setManualMode(false) }} className="px-4 py-2 border rounded">Close</button>
              </div>
            </form>
          </div>
        </div>
      )}
      <div className="mb-6 flex items-center justify-between">
        <SortDropdown onSort={handleSort} />
        <div className="flex items-center space-x-2">
          <label className="text-sm text-gray-600">Radius:</label>
          <select value={radiusKm} onChange={(e) => setRadiusKm(Number(e.target.value))} className="border rounded px-2 py-1">
            <option value={5}>5 km</option>
            <option value={10}>10 km</option>
            <option value={20}>20 km</option>
            <option value={30}>30 km</option>
          </select>
        </div>
      </div>
      {restaurants.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No restaurants found within 20 km</p>
        </div>
      ) : (
        <div ref={listRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {restaurants.map((restaurant) => (
            <RestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              distance={restaurant.distance_km}
              onClick={() => handleRestaurantClick(restaurant)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
