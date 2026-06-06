import React, { useState, useEffect, useRef } from 'react'
import { connectWebSocket, sendWebSocketMessage, disconnectWebSocket } from '../services/websocket'

export const ChatBox = ({ roomName, userId }) => {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    connectWebSocket(
      roomName,
      (data) => {
        setMessages((prev) => [...prev, data])
      },
      (error) => console.error('WebSocket error:', error),
      () => console.log('WebSocket closed')
    )
    return () => disconnectWebSocket()
  }, [roomName])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (input.trim()) {
      sendWebSocketMessage(input, userId, null)
      setInput('')
    }
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-md">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.sender_id === userId ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`px-4 py-2 rounded-lg max-w-xs ${
                msg.sender_id === userId
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-200 text-gray-900'
              }`}
            >
              <p>{msg.message}</p>
              <span className="text-xs opacity-70">
                {new Date(msg.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="border-t p-3 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type message..."
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500"
        />
        <button onClick={handleSend} className="btn-primary">
          Send
        </button>
      </div>
    </div>
  )
}
