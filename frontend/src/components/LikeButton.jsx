import React from 'react'

export const LikeButton = ({ menuItemId, onLike, isLiked = false, likeCount = 0 }) => {
  return (
    <button
      onClick={() => onLike(menuItemId)}
      className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
        isLiked ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600 hover:bg-red-100'
      }`}
    >
      <span>❤️</span>
      <span>{likeCount}</span>
    </button>
  )
}
