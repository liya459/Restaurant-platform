import React, { useState, useEffect } from 'react'
import { recommendationAPI, offerAPI } from '../services/api'
import { OfferBanner, MenuItem } from '../components'
import { useUIStore } from '../store'

export const RecommendationsPage = () => {
  const [recommendations, setRecommendations] = useState([])
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useUIStore()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const recRes = await recommendationAPI.getFoodRecommendations()
        setRecommendations(recRes.data)

        const offerRes = await offerAPI.getActiveOffers()
        setOffers(offerRes.data)
      } catch (error) {
        showToast('Failed to fetch recommendations', 'error')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return <div className="container py-8">Loading recommendations...</div>
  }

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold mb-6">✨ Recommendations & Offers</h1>

      {offers.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Active Offers</h2>
          <div className="space-y-3">
            {offers.map((offer) => (
              <OfferBanner key={offer.id} offer={offer} />
            ))}
          </div>
        </div>
      )}

      {recommendations.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-4">Popular Items</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendations.map((rec) => (
              <div key={rec.menu_item.id}>
                <MenuItem item={rec.menu_item} onLike={() => {}} onAddToCart={() => {}} />
                {rec.reason && <p className="text-xs text-gray-500 mt-2">💡 {rec.reason}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
