# Chat App with Rooms

A real-time chat application with room support built using Bun, WebSocket, and SQLite.

## Features

- Real-time bidirectional communication via WebSocket
- Multiple chat rooms with auto-creation
- Message persistence with SQLite
- Last 50 messages history when joining a room
- User join/leave notifications
- Room listing with active user counts

## Architecture

- **Runtime**: Bun
- **Protocol**: WebSocket
- **Database**: SQLite (built-in with Bun)
- **Language**: TypeScript

## Installation

```bash
bun install
```

## Running the Server

```bash
bun start
# or for development with auto-reload
bun dev
```

The server will start on `ws://localhost:3000`

## WebSocket API

### Client → Server Messages

#### Join Room
```json
{
  "type": "join_room",
  "roomName": "general",
  "username": "Alice"
}
```

#### Leave Room
```json
{
  "type": "leave_room"
}
```

#### Send Message
```json
{
  "type": "send_message",
  "content": "Hello everyone!"
}
```

#### List Rooms
```json
{
  "type": "list_rooms"
}
```

### Server → Client Messages

#### Room Joined (with history)
```json
{
  "type": "room_joined",
  "roomName": "general",
  "history": [
    {
      "username": "Bob",
      "content": "Hi!",
      "timestamp": 1717934400000
    }
  ]
}
```

#### New Message
```json
{
  "type": "new_message",
  "username": "Alice",
  "content": "Hello everyone!",
  "timestamp": 1717934401000
}
```

#### User Joined Notification
```json
{
  "type": "user_joined",
  "username": "Charlie",
  "roomName": "general"
}
```

#### User Left Notification
```json
{
  "type": "user_left",
  "username": "Charlie",
  "roomName": "general"
}
```

#### Rooms List
```json
{
  "type": "rooms_list",
  "rooms": [
    {
      "name": "general",
      "userCount": 5,
      "createdAt": 1717934000000
    }
  ]
}
```

#### Error
```json
{
  "type": "error",
  "message": "Error description"
}
```

## Testing with Browser Console

```javascript
// Connect to WebSocket
const ws = new WebSocket('ws://localhost:3000');

// Handle incoming messages
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Received:', data);
};

// Join a room
ws.onopen = () => {
  ws.send(JSON.stringify({
    type: 'join_room',
    roomName: 'general',
    username: 'Alice'
  }));
};

// Send a message
function sendMessage(content) {
  ws.send(JSON.stringify({
    type: 'send_message',
    content: content
  }));
}

// List all rooms
function listRooms() {
  ws.send(JSON.stringify({
    type: 'list_rooms'
  }));
}

// Leave room
function leaveRoom() {
  ws.send(JSON.stringify({
    type: 'leave_room'
  }));
}
```

## Project Structure

```
1-chat/
├── src/
│   ├── types.ts              # TypeScript type definitions
│   ├── database/
│   │   ├── db.ts            # Database initialization
│   │   └── queries.ts       # Database queries
│   └── websocket/
│       ├── server.ts        # WebSocket server setup
│       ├── handler.ts       # Message handler logic
│       └── manager.ts       # Client & room management
├── chat.db                   # SQLite database (auto-created)
├── index.ts                  # Main entry point
└── package.json
```

## Configuration

Edit constants in the respective files:

- `PORT` in `index.ts` (default: 3000)
- `MAX_MESSAGE_LENGTH` in `src/websocket/handler.ts` (default: 1000)
- `MESSAGE_HISTORY_LIMIT` in `src/database/queries.ts` (default: 50)
- `DB_PATH` in `src/database/db.ts` (default: ./chat.db)

## Database Schema

### Rooms Table
- `id` - Primary key
- `name` - Unique room name
- `created_at` - Creation timestamp

### Messages Table
- `id` - Primary key
- `room_id` - Foreign key to rooms
- `username` - Message sender
- `content` - Message content
- `timestamp` - Message timestamp

## License

MIT
