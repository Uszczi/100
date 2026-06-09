import { db } from "./db";
import type { RoomRecord, MessageRecord, MessageData } from "../types";

const MESSAGE_HISTORY_LIMIT = 50;

/**
 * Create a new room or get existing room by name
 */
export function createOrGetRoom(name: string): RoomRecord {
  // Try to get existing room
  const existing = db
    .query<RoomRecord, [string]>("SELECT * FROM rooms WHERE name = ?")
    .get(name);

  if (existing) {
    return existing;
  }

  // Create new room
  const timestamp = Date.now();
  const result = db.run("INSERT INTO rooms (name, created_at) VALUES (?, ?)", [
    name,
    timestamp,
  ]);

  return {
    id: result.lastInsertRowid as number,
    name,
    created_at: timestamp,
  };
}

/**
 * Get room by name
 */
export function getRoomByName(name: string): RoomRecord | null {
  const room = db
    .query<RoomRecord, [string]>("SELECT * FROM rooms WHERE name = ?")
    .get(name);

  return room || null;
}

/**
 * Save a message to the database
 */
export function saveMessage(
  roomId: number,
  username: string,
  content: string
): MessageRecord {
  const timestamp = Date.now();
  const result = db.run(
    "INSERT INTO messages (room_id, username, content, timestamp) VALUES (?, ?, ?, ?)",
    [roomId, username, content, timestamp]
  );

  return {
    id: result.lastInsertRowid as number,
    room_id: roomId,
    username,
    content,
    timestamp,
  };
}

/**
 * Get recent messages for a room
 */
export function getRecentMessages(
  roomId: number,
  limit: number = MESSAGE_HISTORY_LIMIT
): MessageData[] {
  const messages = db
    .query<MessageRecord, [number, number]>(
      `SELECT * FROM messages 
       WHERE room_id = ? 
       ORDER BY timestamp DESC 
       LIMIT ?`
    )
    .all(roomId, limit);

  // Reverse to get chronological order (oldest first)
  return messages.reverse().map((msg) => ({
    username: msg.username,
    content: msg.content,
    timestamp: msg.timestamp,
  }));
}

/**
 * Get all rooms
 */
export function getAllRooms(): RoomRecord[] {
  const rooms = db
    .query<RoomRecord, []>("SELECT * FROM rooms ORDER BY created_at DESC")
    .all();

  return rooms;
}

/**
 * Delete a room (currently unused, but available for future use)
 */
export function deleteRoom(roomId: number): void {
  db.run("DELETE FROM rooms WHERE id = ?", [roomId]);
}
