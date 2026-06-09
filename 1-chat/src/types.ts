// WebSocket message types

// Client -> Server messages
export type ClientMessage =
  | JoinRoomMessage
  | LeaveRoomMessage
  | SendMessageMessage
  | ListRoomsMessage;

export interface JoinRoomMessage {
  type: "join_room";
  roomName: string;
  username: string;
}

export interface LeaveRoomMessage {
  type: "leave_room";
}

export interface SendMessageMessage {
  type: "send_message";
  content: string;
}

export interface ListRoomsMessage {
  type: "list_rooms";
}

// Server -> Client messages
export type ServerMessage =
  | RoomJoinedMessage
  | RoomLeftMessage
  | NewMessageMessage
  | UserJoinedMessage
  | UserLeftMessage
  | RoomsListMessage
  | ErrorMessage;

export interface RoomJoinedMessage {
  type: "room_joined";
  roomName: string;
  history: MessageData[];
}

export interface RoomLeftMessage {
  type: "room_left";
  roomName: string;
}

export interface NewMessageMessage {
  type: "new_message";
  username: string;
  content: string;
  timestamp: number;
}

export interface UserJoinedMessage {
  type: "user_joined";
  username: string;
  roomName: string;
}

export interface UserLeftMessage {
  type: "user_left";
  username: string;
  roomName: string;
}

export interface RoomsListMessage {
  type: "rooms_list";
  rooms: RoomInfo[];
}

export interface ErrorMessage {
  type: "error";
  message: string;
}

// Data structures
export interface MessageData {
  username: string;
  content: string;
  timestamp: number;
}

export interface RoomInfo {
  name: string;
  userCount: number;
  createdAt: number;
}

// Internal state management
export interface ClientState {
  ws: any; // WebSocket from Bun
  username: string | null;
  roomId: number | null;
  roomName: string | null;
}

// Database records
export interface RoomRecord {
  id: number;
  name: string;
  created_at: number;
}

export interface MessageRecord {
  id: number;
  room_id: number;
  username: string;
  content: string;
  timestamp: number;
}
