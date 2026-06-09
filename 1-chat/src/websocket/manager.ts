import { ServerWebSocket } from "bun";
import type { ClientState, ServerMessage, RoomInfo } from "../types";
import { getAllRooms } from "../database/queries";

// State management
const clients = new Map<string, ClientState>();
const rooms = new Map<number, Set<string>>();

/**
 * Generate unique client ID
 */
function generateClientId(): string {
  return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Add a new client connection
 */
export function addClient(ws: ServerWebSocket<unknown>): string {
  const clientId = generateClientId();
  clients.set(clientId, {
    ws,
    username: null,
    roomId: null,
    roomName: null,
  });
  return clientId;
}

/**
 * Remove a client connection
 */
export function removeClient(clientId: string): void {
  const client = clients.get(clientId);
  if (client && client.roomId !== null) {
    // Remove from room
    const roomClients = rooms.get(client.roomId);
    if (roomClients) {
      roomClients.delete(clientId);
      if (roomClients.size === 0) {
        // Room is empty but we keep it (per requirements)
        rooms.delete(client.roomId);
      }
    }
  }
  clients.delete(clientId);
}

/**
 * Get client state
 */
export function getClient(clientId: string): ClientState | undefined {
  return clients.get(clientId);
}

/**
 * Join a room
 */
export function joinRoom(
  clientId: string,
  roomId: number,
  roomName: string,
  username: string
): void {
  const client = clients.get(clientId);
  if (!client) return;

  // Update client state
  client.roomId = roomId;
  client.roomName = roomName;
  client.username = username;

  // Add to room
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
  }
  rooms.get(roomId)!.add(clientId);
}

/**
 * Leave current room
 */
export function leaveRoom(clientId: string): {
  roomId: number;
  roomName: string;
  username: string;
} | null {
  const client = clients.get(clientId);
  if (!client || client.roomId === null) return null;

  const roomId = client.roomId;
  const roomName = client.roomName!;
  const username = client.username!;

  // Remove from room
  const roomClients = rooms.get(roomId);
  if (roomClients) {
    roomClients.delete(clientId);
    if (roomClients.size === 0) {
      rooms.delete(roomId);
    }
  }

  // Update client state
  client.roomId = null;
  client.roomName = null;
  client.username = null;

  return { roomId, roomName, username };
}

/**
 * Broadcast message to all clients in a room
 */
export function broadcast(
  roomId: number,
  message: ServerMessage,
  excludeClientId?: string
): void {
  const roomClients = rooms.get(roomId);
  if (!roomClients) return;

  const messageStr = JSON.stringify(message);

  for (const clientId of roomClients) {
    if (clientId === excludeClientId) continue;

    const client = clients.get(clientId);
    if (client) {
      client.ws.send(messageStr);
    }
  }
}

/**
 * Send message to a specific client
 */
export function sendToClient(clientId: string, message: ServerMessage): void {
  const client = clients.get(clientId);
  if (client) {
    client.ws.send(JSON.stringify(message));
  }
}

/**
 * Get number of users in a room
 */
export function getRoomUserCount(roomId: number): number {
  const roomClients = rooms.get(roomId);
  return roomClients ? roomClients.size : 0;
}

/**
 * Get all rooms with current user counts
 */
export function getRoomsWithUserCounts(): RoomInfo[] {
  const allRooms = getAllRooms();

  return allRooms.map((room) => ({
    name: room.name,
    userCount: getRoomUserCount(room.id),
    createdAt: room.created_at,
  }));
}
