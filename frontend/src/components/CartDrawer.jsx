import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '../store'
import FocusTrap from 'focus-trap-react'

export default function CartDrawer({ open, onClose }) {
  const { items, removeItem, updateQuantity, clearCart } = useCartStore()

  const multiplier = (p) => (p === 'quarter' ? 0.25 : p === 'half' ? 0.5 : 1)
  const total = items.reduce((s, i) => s + ((parseFloat(i.price || 0) * multiplier(i.portion || 'full')) * (i.qty || 1)), 0)
  const drawerRef = useRef(null)
  const previouslyFocused = useRef(null)

  useEffect(() => {
    // Lock scroll
    if (open) {
      document.body.style.overflow = 'hidden'
      console.log('Cart drawer opened')
    } else {
      document.body.style.overflow = ''
      console.log('Cart drawer closed')
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    if (!open) return
    previouslyFocused.current = document.activeElement
    return () => {
      // restore focus when drawer closes
      try {
        if (previouslyFocused.current) previouslyFocused.current.focus()
      } catch (err) {}
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex" style={{ zIndex: 9999 }} onClick={onClose}>
      <div 
        className="absolute inset-0 bg-black/40" 
        aria-hidden="true"
        style={{ zIndex: 9998 }}
      />
      <FocusTrap focusTrapOptions={{ escapeDeactivates: true }}>
        <aside
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-title"
          className="ml-auto w-full max-w-md bg-white h-full shadow-elevated p-6 overflow-auto"
          style={{ zIndex: 9999 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 id="cart-title" className="text-xl font-bold">Your Cart</h3>
            <button type="button" onClick={onClose} className="text-neutral700 focus-ring" aria-label="Close cart">✕</button>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-12 text-neutral700">Your cart is empty</div>
          ) : (
            <div className="space-y-4">
            {items.map((it) => (
              <div key={`${it.id}-${it.portion}`} className="flex items-center gap-3">
                <img src={it.image || '/placeholder.svg'} alt={it.name} className="h-16 w-16 rounded-md object-cover" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold">{it.name}</div>
                    <div className="font-bold text-primary">₹{((parseFloat(it.price)||0) * multiplier(it.portion||'full')).toFixed(2)}</div>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <button type="button" onClick={() => updateQuantity(it.id, it.portion, (it.qty||1)-1)} className="px-2 py-1 bg-gray-100 rounded" aria-label={`Decrease quantity of ${it.name}`}>-</button>
                    <div className="px-3 py-1 border rounded" aria-live="polite">{it.qty}</div>
                    <button type="button" onClick={() => updateQuantity(it.id, it.portion, (it.qty||1)+1)} className="px-2 py-1 bg-gray-100 rounded" aria-label={`Increase quantity of ${it.name}`}>+</button>
                    <button type="button" onClick={() => removeItem(it.id, it.portion)} className="ml-auto text-sm text-red-500" aria-label={`Remove ${it.name}`}>Remove</button>
                  </div>
                </div>
              </div>
            ))}

            <div className="pt-4 border-t">
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm text-neutral700">Total</div>
                <div className="text-xl font-bold text-neutral900">₹{total.toFixed(2)}</div>
              </div>
                <div className="flex gap-2">
                <button type="button" onClick={() => { clearCart(); onClose() }} className="flex-1 btn-ghost">Clear</button>
                <button
                  type="button"
                  onClick={() => { onClose(); navigate('/payment') }}
                  className="flex-1 btn-primary w-full inline-flex items-center justify-center"
                >
                  Checkout
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
      </FocusTrap>
    </div>
  )
}
