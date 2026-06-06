import Button from './Button'

import { useState } from 'react'

export default function MenuCard({ item, onEdit = () => {}, onAdd = () => {}, onLike = () => {} }) {
  const [portion, setPortion] = useState(item.portion_type || (item.portion_choices && item.portion_choices[0]) || 'full')
  const portionOptions = item.portion_choices || ['quarter', 'half', 'full']

  const multiplier = (p) => (p === 'quarter' ? 0.25 : p === 'half' ? 0.5 : 1)
  const displayPrice = (parseFloat(item.price) || 0) * multiplier(portion)

  return (
    <article className="surface-plate rounded-lg overflow-hidden hover:shadow-elevated transform transition-all duration-300 hover:-translate-y-1">
      <div className="relative h-44 md:h-56 bg-gray-100">
        <img src={item.image || '/placeholder.svg'} alt={item.name} className="w-full h-full object-cover transition-transform duration-400 hover:scale-105" />
        {item.is_special && <span className="absolute top-3 left-3 bg-accent text-neutral900 px-2 py-1 rounded-md text-xs">Special</span>}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg text-neutral900">{item.name}</h3>
        <p className="text-sm text-neutral700 truncate mt-1">{item.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <div className="text-xl font-bold text-primary">₹{displayPrice.toFixed(2)}</div>
          <div className="flex gap-2 items-center">
            <button type="button" onClick={() => onEdit(item)} className="text-sm px-3 py-1 rounded-md bg-accentLight text-accentAlt">Edit</button>
            <button type="button" onClick={() => onLike(item.id)} className={`text-sm px-3 py-1 rounded-md ${item.liked ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-700 hover:bg-red-100'}`}>
              ❤️ {item.likes_count || 0}
            </button>
            <select value={portion} onChange={(e) => setPortion(e.target.value)} className="text-sm px-2 py-1 rounded-md border">
              {portionOptions.map((p) => (
                <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
              ))}
            </select>
            <Button onClick={() => onAdd(item, portion)} variant="cta" className="text-sm px-3 py-1">Add</Button>
          </div>
        </div>
      </div>
    </article>
  )
}
