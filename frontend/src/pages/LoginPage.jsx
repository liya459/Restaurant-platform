import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authAPI } from '../services/api'
import { useAuthStore, useUIStore } from '../store'

export const LoginPage = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { setTokens, setUser } = useAuthStore()
  const { showToast } = useUIStore()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      console.log('Login attempt:', { username, password: '***' })
      const res = await authAPI.login(username, password)
      console.log('Login success:', res.data)
      setTokens(res.data.access, res.data.refresh)
      
      // Fetch full user profile after successful login
      try {
        const profileRes = await authAPI.getProfile()
        if (profileRes?.data?.user) {
          console.log('Profile fetched after login:', profileRes.data.user)
          setUser(profileRes.data.user)
        }
      } catch (profileError) {
        console.warn('Failed to fetch profile after login, using username fallback:', profileError)
        setUser({ username })
      }
      
      showToast('Login successful!', 'success')
      navigate('/')
    } catch (error) {
      console.error('Login error:', error)
      const errorMsg = error.response?.data?.detail || error.response?.data?.non_field_errors?.[0] || error.message || 'Login failed'
      showToast(errorMsg, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-8 max-w-md mx-auto">
      <div className="card">
        <h1 className="text-3xl font-bold mb-6 text-center">🍽️ Login</h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Username or Email</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="johndoe"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-2 disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="text-center text-sm mt-4">
          Don't have an account?{' '}
          <Link to="/register" className="text-orange-500 hover:text-orange-600 font-medium">
            Register here
          </Link>
        </p>
      </div>
    </div>
  )
}
