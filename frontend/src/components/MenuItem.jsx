import React from 'react'

const PLACEHOLDER_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect fill="%23f3f4f6" width="100%" height="100%"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23999" font-size="28">No Image</text></svg>'

export const MenuItem = ({ item, onLike, onAddToCart }) => {
  const imageSrc = item.image || PLACEHOLDER_SVG
  const portionOptions = item.portion_choices || ['quarter', 'half', 'full']
  const [portion, setPortion] = React.useState(item.portion_type || portionOptions[0])
  const multiplier = (p) => (p === 'quarter' ? 0.25 : p === 'half' ? 0.5 : 1)
  const displayPrice = (parseFloat(item.price) || 0) * multiplier(portion)
  return (
    <div className="card hover:shadow-lg transition-shadow">
      <img src={imageSrc} alt={item.name} className="w-full h-40 object-cover rounded-lg mb-3" />
      <h3 className="font-bold text-lg">{item.name}</h3>
      <p className="text-gray-600 text-sm mb-2">{item.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-orange-500">₹{displayPrice.toFixed(2)}</span>
        {item.is_special && <span className="badge badge-warning text-xs bg-yellow-200 px-2 py-1 rounded">Special</span>}
      </div>
      <div className="flex gap-2 mt-3 items-center">
        <button
          onClick={() => onLike(item.id)}
          className={`flex items-center gap-2 px-3 py-1 rounded-lg text-sm font-medium ${item.liked ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600 hover:bg-red-100'}`}>
          <span>❤️</span>
          <span>{item.likes_count}</span>
        </button>
        <select value={portion} onChange={(e) => setPortion(e.target.value)} className="text-sm px-2 py-1 rounded-md border">
          {portionOptions.map((p) => (
            <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
          ))}
        </select>
        <button
          onClick={() => onAddToCart(item, portion)}
          className="flex-1 btn-primary text-sm"
        >
          Add
        </button>
      </div>
    </div>
  )
}
