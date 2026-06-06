import React, { useState, useEffect, useRef } from 'react'
import { chatAPI } from '../services/api'
import { useAuthStore, useUIStore } from '../store'

export const RestaurantChat = ({ restaurantId, restaurantName }) => {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef(null)
  const { user } = useAuthStore()
  const { showToast } = useUIStore()

  // Fetch messages for this restaurant
  useEffect(() => {
    const fetchMessages = async () => {
      if (!restaurantId) return
      setLoading(true)
      try {
        const res = await chatAPI.getRestaurantMessages(restaurantId)
        console.log('[RestaurantChat] Fetched messages:', res.data)
        setMessages(res.data || [])
      } catch (error) {
        console.error('[RestaurantChat] Failed to fetch messages:', error)
        showToast('Failed to load messages', 'error')
      } finally {
        setLoading(false)
      }
    }

    fetchMessages()
    // Poll for new messages every 3 seconds
    const interval = setInterval(fetchMessages, 3000)
    return () => clearInterval(interval)
  }, [restaurantId, showToast])

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async () => {
    if (!input.trim()) return
    
    setSending(true)
    try {
      const res = await chatAPI.sendRestaurantMessage(restaurantId, { message: input })
      console.log('[RestaurantChat] Message sent:', res.data)
      setMessages((prev) => [...prev, res.data])
      setInput('')
      showToast('Message sent!', 'success')
    } catch (error) {
      console.error('[RestaurantChat] Failed to send message:', error)
      showToast('Failed to send message', 'error')
    } finally {
      setSending(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="flex flex-col h-96 bg-white rounded-lg shadow-md border border-gray-200">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-accentAlt text-white p-3 rounded-t-lg">
        <h3 className="text-lg font-semibold">💬 Chat with {restaurantName}</h3>
        <p className="text-xs text-white/80">Send messages to the restaurant</p>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
        {loading ? (
          <div className="text-center text-neutral700">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="text-center text-neutral700">
            <p className="text-sm">No messages yet</p>
            <p className="text-xs mt-1">Start a conversation with the restaurant!</p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={msg.id || idx}
              className={`flex ${msg.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`px-4 py-2 rounded-lg max-w-xs text-sm ${
                  msg.sender_id === user?.id
                    ? 'bg-gradient-to-r from-primary to-accentAlt text-white'
                    : 'bg-white border border-gray-200 text-gray-900'
                }`}
              >
                <p className="break-words">{msg.message}</p>
                <span className={`text-xs block mt-1 ${
                  msg.sender_id === user?.id ? 'text-white/70' : 'text-neutral600'
                }`}>
                  {msg.sender_id === user?.id ? 'You' : restaurantName} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 p-3 flex gap-2 bg-white rounded-b-lg">
        <textarea
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
          rows="2"
          disabled={sending}
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none text-sm disabled:opacity-50"
        />
        <button
          onClick={handleSendMessage}
          disabled={sending || !input.trim()}
          className="btn-primary px-4 py-2 self-end disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {sending ? '...' : 'Send'}
        </button>
      </div>
    </div>
  )
}
