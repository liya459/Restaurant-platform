import React from 'react'

export const OfferBanner = ({ offer }) => {
  return (
    <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-lg p-4 text-white shadow-md">
      <h3 className="font-bold text-lg">{offer.title}</h3>
      <p className="text-sm mb-2">{offer.description}</p>
      <p className="text-xs opacity-90">
        Valid till {new Date(offer.valid_to).toLocaleDateString()}
      </p>
    </div>
  )
}
