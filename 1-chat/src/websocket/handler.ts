import type {
  ClientMessage,
  JoinRoomMessage,
  SendMessageMessage,
} from "../types";
import {
  createOrGetRoom,
  saveMessage,
  getRecentMessages,
} from "../database/queries";
import {
  getClient,
  joinRoom,
  leaveRoom,
  broadcast,
  sendToClient,
  getRoomsWithUserCounts,
} from "./manager";

const MAX_MESSAGE_LENGTH = 1000;
const MAX_USERNAME_LENGTH = 50;
const MAX_ROOM_NAME_LENGTH = 50;

/**
 * Handle incoming WebSocket message
 */
export function handleMessage(clientId: string, data: string): void {
  try {
    const message = JSON.parse(data) as ClientMessage;

    switch (message.type) {
      case "join_room":
        handleJoinRoom(clientId, message);
        break;
      case "leave_room":
        handleLeaveRoom(clientId);
        break;
      case "send_message":
        handleSendMessage(clientId, message);
        break;
      case "list_rooms":
        handleListRooms(clientId);
        break;
      default:
        sendToClient(clientId, {
          type: "error",
          message: "Unknown message type",
        });
    }
  } catch (error) {
    sendToClient(clientId, {
      type: "error",
      message: "Invalid message format",
    });
  }
}

/**
 * Handle join room request
 */
function handleJoinRoom(clientId: string, message: JoinRoomMessage): void {
  const client = getClient(clientId);
  if (!client) return;

  // Validate input
  if (!message.roomName || typeof message.roomName !== "string") {
    sendToClient(clientId, {
      type: "error",
      message: "Room name is required",
    });
    return;
  }

  if (!message.username || typeof message.username !== "string") {
    sendToClient(clientId, {
      type: "error",
      message: "Username is required",
    });
    return;
  }

  // Validate lengths
  if (message.roomName.length > MAX_ROOM_NAME_LENGTH) {
    sendToClient(clientId, {
      type: "error",
      message: `Room name too long (max ${MAX_ROOM_NAME_LENGTH} characters)`,
    });
    return;
  }

  if (message.username.length > MAX_USERNAME_LENGTH) {
    sendToClient(clientId, {
      type: "error",
      message: `Username too long (max ${MAX_USERNAME_LENGTH} characters)`,
    });
    return;
  }

  // Check if already in a room
  if (client.roomId !== null) {
    sendToClient(clientId, {
      type: "error",
      message: "Already in a room. Leave current room first.",
    });
    return;
  }

  try {
    // Create or get room
    const room = createOrGetRoom(message.roomName);

    // Join room
    joinRoom(clientId, room.id, room.name, message.username);

    // Get message history
    const history = getRecentMessages(room.id);

    // Send confirmation with history
    sendToClient(clientId, {
      type: "room_joined",
      roomName: room.name,
      history,
    });

    // Broadcast to others in room
    broadcast(
      room.id,
      {
        type: "user_joined",
        username: message.username,
        roomName: room.name,
      },
      clientId
    );
  } catch (error) {
    console.error("Error joining room:", error);
    sendToClient(clientId, {
      type: "error",
      message: "Failed to join room",
    });
  }
}

/**
 * Handle leave room request
 */
function handleLeaveRoom(clientId: string): void {
  const result = leaveRoom(clientId);

  if (!result) {
    sendToClient(clientId, {
      type: "error",
      message: "Not in a room",
    });
    return;
  }

  // Send confirmation
  sendToClient(clientId, {
    type: "room_left",
    roomName: result.roomName,
  });

  // Broadcast to others in room
  broadcast(result.roomId, {
    type: "user_left",
    username: result.username,
    roomName: result.roomName,
  });
}

/**
 * Handle send message request
 */
function handleSendMessage(
  clientId: string,
  message: SendMessageMessage
): void {
  const client = getClient(clientId);
  if (!client) return;

  // Check if in a room
  if (client.roomId === null || client.username === null) {
    sendToClient(clientId, {
      type: "error",
      message: "Must join a room before sending messages",
    });
    return;
  }

  // Validate message content
  if (!message.content || typeof message.content !== "string") {
    sendToClient(clientId, {
      type: "error",
      message: "Message content is required",
    });
    return;
  }

  if (message.content.length > MAX_MESSAGE_LENGTH) {
    sendToClient(clientId, {
      type: "error",
      message: `Message too long (max ${MAX_MESSAGE_LENGTH} characters)`,
    });
    return;
  }

  if (message.content.trim().length === 0) {
    sendToClient(clientId, {
      type: "error",
      message: "Message cannot be empty",
    });
    return;
  }

  try {
    // Save message to database
    const savedMessage = saveMessage(
      client.roomId,
      client.username,
      message.content
    );

    // Broadcast to all clients in room (including sender)
    broadcast(client.roomId, {
      type: "new_message",
      username: savedMessage.username,
      content: savedMessage.content,
      timestamp: savedMessage.timestamp,
    });
  } catch (error) {
    console.error("Error sending message:", error);
    sendToClient(clientId, {
      type: "error",
      message: "Failed to send message",
    });
  }
}

/**
 * Handle list rooms request
 */
function handleListRooms(clientId: string): void {
  try {
    const rooms = getRoomsWithUserCounts();

    sendToClient(clientId, {
      type: "rooms_list",
      rooms,
    });
  } catch (error) {
    console.error("Error listing rooms:", error);
    sendToClient(clientId, {
      type: "error",
      message: "Failed to list rooms",
    });
  }
}
