import { initializeDatabase } from "./src/database/db";
import { createWebSocketServer } from "./src/websocket/server";

const PORT = 3000;

// Initialize database
console.log("Initializing database...");
initializeDatabase();

// Start WebSocket server
console.log(`Starting WebSocket server on port ${PORT}...`);
const server = createWebSocketServer(PORT);

console.log(`\n✓ Chat server is running!`);
console.log(`  WebSocket: ws://localhost:${PORT}`);
console.log(`  Health check: http://localhost:${PORT}/health`);
console.log(`\nPress Ctrl+C to stop the server.\n`);