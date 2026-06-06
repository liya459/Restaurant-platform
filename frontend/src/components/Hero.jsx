import Button from './Button'

export default function Hero({ onPrimary = () => {}, onSecondary = () => {} }) {
  const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
  const SERVER_BASE = API_BASE.replace(/\/api\/?$/, '')
  const heroImage = `${SERVER_BASE}/media/home/liya_bites.png`
  return (
    <section className="bg-gradient-to-br from-primary/6 via-accentLight to-white rounded-2xl p-8 mb-8">
      <div className="container grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-neutral900 leading-tight">Savor the best dishes in town</h1>
          <p className="mt-4 text-neutral700">Discover top-rated restaurants, mouth-watering menus, and effortless ordering — all in one place.</p>

          <div className="mt-3">
            <span className="accent-pill">Popular • Curated</span>
          </div>

          <div className="mt-6 flex gap-3">
            <Button onClick={onPrimary}>Order Now</Button>
            <Button variant="ghost" onClick={onSecondary}>Reserve a table</Button>
          </div>
        </div>

        <div className="relative">
          <div className="h-64 md:h-80 rounded-xl overflow-hidden shadow-card">
            <img src={heroImage} alt="Delicious food" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>
    </section>
  )
}
