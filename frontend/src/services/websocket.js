let ws = null

export const connectWebSocket = (roomName, onMessage, onError, onClose) => {
  const WS_URL = import.meta.env.VITE_WS_URL || `ws://localhost:8000/ws/chat/${roomName}/`
  
  try {
    ws = new WebSocket(WS_URL)

    ws.onopen = () => {
      console.log(`WebSocket connected to ${roomName}`)
    }

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      onMessage(data)
    }

    ws.onerror = (event) => {
      console.error('WebSocket error:', event)
      onError?.(event)
    }

    ws.onclose = () => {
      console.log('WebSocket disconnected')
      onClose?.()
    }
  } catch (error) {
    console.error('Failed to connect WebSocket:', error)
    onError?.(error)
  }

  return ws
}

export const sendWebSocketMessage = (message, senderID, receiverID) => {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({
      message,
      sender_id: senderID,
      receiver_id: receiverID,
    }))
  } else {
    console.warn('WebSocket not connected')
  }
}

export const disconnectWebSocket = () => {
  if (ws) {
    ws.close()
    ws = null
  }
}
