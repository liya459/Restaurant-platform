import { useState } from 'react'
import { ownerAPI } from '../services/api'
import { useNavigate } from 'react-router-dom'

export default function OwnerRegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    restaurant_name: '',
    username: '',
    first_name: '',
    last_name: '',
    gst_number: '',
    email: '',
    phone: '',
    password: '',
    password_confirm: '',
    lat: '',
    lon: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const useMyLocation = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported')
    navigator.geolocation.getCurrentPosition((pos) => {
      setForm({ ...form, lat: pos.coords.latitude, lon: pos.coords.longitude })
    }, (err) => {
      alert('Unable to fetch location')
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (form.password !== form.password_confirm) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    try {
      const payload = {
        username: form.username || form.email,
        email: form.email,
        phone: form.phone,
        password: form.password,
        password_confirm: form.password_confirm,
        first_name: form.first_name,
        last_name: form.last_name,
        restaurant_name: form.restaurant_name,
        gst_number: form.gst_number,
        lat: form.lat,
        lon: form.lon,
      }
      const res = await ownerAPI.registerOwner(payload)
      // After registration, redirect to owner area and show pending message
      alert('Registration successful. Your restaurant is pending admin approval.')
      navigate('/owner')
    } catch (err) {
      console.error(err)
      setError(err.response?.data || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container">
        <h1 className="text-3xl font-bold mb-6">Register as Restaurant Owner</h1>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Restaurant Name</label>
            <input name="restaurant_name" value={form.restaurant_name} onChange={handleChange} className="mt-1 px-4 py-2 border rounded w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">GST Number</label>
            <input name="gst_number" value={form.gst_number} onChange={handleChange} className="mt-1 px-4 py-2 border rounded w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">Owner First Name</label>
            <input name="first_name" value={form.first_name} onChange={handleChange} className="mt-1 px-4 py-2 border rounded w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">Owner Last Name</label>
            <input name="last_name" value={form.last_name} onChange={handleChange} className="mt-1 px-4 py-2 border rounded w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">Username (optional)</label>
            <input name="username" value={form.username} onChange={handleChange} className="mt-1 px-4 py-2 border rounded w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">Email</label>
            <input name="email" value={form.email} onChange={handleChange} type="email" className="mt-1 px-4 py-2 border rounded w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">Phone</label>
            <input name="phone" value={form.phone} onChange={handleChange} className="mt-1 px-4 py-2 border rounded w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">Password</label>
            <input name="password" value={form.password} onChange={handleChange} type="password" className="mt-1 px-4 py-2 border rounded w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">Confirm Password</label>
            <input name="password_confirm" value={form.password_confirm} onChange={handleChange} type="password" className="mt-1 px-4 py-2 border rounded w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">Location (lat)</label>
            <input name="lat" value={form.lat} onChange={handleChange} className="mt-1 px-4 py-2 border rounded w-full" />
          </div>

          <div>
            <label className="block text-sm font-medium">Location (lon)</label>
            <input name="lon" value={form.lon} onChange={handleChange} className="mt-1 px-4 py-2 border rounded w-full" />
          </div>

          <div className="md:col-span-2 flex items-center gap-3">
            <button type="button" onClick={useMyLocation} className="btn-secondary">Use my location</button>
            <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Registering...' : 'Register as Owner'}</button>
          </div>

          {error && (
            <div className="md:col-span-2 text-red-600">{typeof error === 'string' ? error : JSON.stringify(error)}</div>
          )}
        </form>
      </div>
    </div>
  )
}
