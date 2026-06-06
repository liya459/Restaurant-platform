import React, { useState } from 'react'
import { ChatBox } from '../components'
import { useAuthStore } from '../store'

export const ChatPage = () => {
  const [roomName, setRoomName] = useState('general')
  const { user } = useAuthStore()

  const userId = user?.id || 1 // fallback to 1 for demo

  return (
    <div className="container py-8 h-screen flex flex-col">
      <h1 className="text-3xl font-bold mb-4">💬 Chat</h1>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          placeholder="Room name..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
        />
      </div>

      <div className="flex-1 min-h-96">
        <ChatBox roomName={roomName} userId={userId} />
      </div>
    </div>
  )
}
