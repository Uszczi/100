import { Database } from "bun:sqlite";

const DB_PATH = "./chat.db";

// Initialize database connection
export const db = new Database(DB_PATH, { create: true });

// Enable foreign keys
db.run("PRAGMA foreign_keys = ON");

// Initialize database schema
export function initializeDatabase() {
  // Create rooms table
  db.run(`
    CREATE TABLE IF NOT EXISTS rooms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      created_at INTEGER NOT NULL
    )
  `);

  // Create messages table
  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room_id INTEGER NOT NULL,
      username TEXT NOT NULL,
      content TEXT NOT NULL,
      timestamp INTEGER NOT NULL,
      FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
    )
  `);

  // Create index for faster message queries
  db.run(`
    CREATE INDEX IF NOT EXISTS idx_messages_room_timestamp 
    ON messages(room_id, timestamp DESC)
  `);

  console.log("Database initialized successfully");
}

// Close database connection (for cleanup)
export function closeDatabase() {
  db.close();
}
