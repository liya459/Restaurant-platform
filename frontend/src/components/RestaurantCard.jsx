import React from 'react'

export const RestaurantCard = ({ restaurant, onClick, distance }) => {
  return (
    <div
      onClick={onClick}
      className="surface-plate cursor-pointer hover:shadow-lg transition-shadow overflow-hidden"
    >
      {/* Owner Profile Section */}
      {restaurant.owner && (
        <div className="flex items-center gap-3 mb-4 pb-4 border-b">
          {restaurant.owner.profile_image ? (
            <img
              src={restaurant.owner.profile_image}
              alt={restaurant.owner.username}
              className="w-12 h-12 rounded-full object-cover border-2 border-orange-300"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold">
              {restaurant.owner.first_name?.charAt(0) || restaurant.owner.username?.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-800">
              {restaurant.owner.first_name || restaurant.owner.username}
            </p>
            <p className="text-xs text-gray-500">@{restaurant.owner.username}</p>
          </div>
        </div>
      )}

      <h3 className="font-bold text-lg">{restaurant.name}</h3>
      <p className="text-gray-600 text-sm mb-2">
        {restaurant.verified && <span className="badge badge-success text-xs bg-green-200 px-2 py-1 rounded mr-1">✓ Verified</span>}
      </p>
      {distance && (
        <p className="text-gray-500 text-sm">
          📍 {distance} km away
        </p>
      )}
      <p className="text-xs text-gray-500 mt-2">
        Lat: {restaurant.lat.toFixed(4)}, Lon: {restaurant.lon.toFixed(4)}
      </p>
      <button className="w-full btn-primary mt-3 text-sm">
        View Menu
      </button>
    </div>
  )
}
