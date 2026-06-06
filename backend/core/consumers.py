from channels.generic.websocket import AsyncWebsocketConsumer
import json
from django.utils import timezone


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        # Expect a query param ?room=<room_name> or path with room
        self.room_name = self.scope['url_route']['kwargs'].get('room_name')
        if not self.room_name:
            await self.close()
            return
        self.group_name = f'chat_{self.room_name}'
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive(self, text_data=None, bytes_data=None):
        data = json.loads(text_data)
        message = data.get('message')
        sender_id = data.get('sender_id')
        receiver_id = data.get('receiver_id')

        # Broadcast to group
        payload = {
            'type': 'chat.message',
            'message': message,
            'sender_id': sender_id,
            'receiver_id': receiver_id,
            'timestamp': timezone.now().isoformat(),
        }
        await self.channel_layer.group_send(self.group_name, payload)

    async def chat_message(self, event):
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'message': event['message'],
            'sender_id': event.get('sender_id'),
            'receiver_id': event.get('receiver_id'),
            'timestamp': event.get('timestamp'),
        }))
