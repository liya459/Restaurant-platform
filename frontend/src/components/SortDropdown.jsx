import React from 'react'

export const SortDropdown = ({ onSort }) => {
  return (
    <select
      onChange={(e) => onSort(e.target.value)}
      className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 cursor-pointer"
    >
      <option value="distance">Nearest First</option>
      <option value="rating">Highest Rated</option>
      <option value="popular">Most Popular</option>
    </select>
  )
}
