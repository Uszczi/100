import type { ServerWebSocket } from "bun";
import { addClient, removeClient, leaveRoom } from "./manager";
import { handleMessage } from "./handler";

export interface WebSocketData {
  clientId: string;
}

/**
 * Create and configure the WebSocket server
 */
export function createWebSocketServer(port: number = 3000) {
  const server = Bun.serve<WebSocketData>({
    port,
    fetch(req, server) {
      // Upgrade to WebSocket
      const success = server.upgrade(req);
      if (success) {
        return undefined;
      }

      // Handle regular HTTP requests
      const url = new URL(req.url);

      if (url.pathname === "/health") {
        return new Response("OK", { status: 200 });
      }

      return new Response("WebSocket server", {
        status: 200,
        headers: {
          "Content-Type": "text/plain",
        },
      });
    },
    websocket: {
      open(ws: ServerWebSocket<WebSocketData>) {
        // Add client to manager
        const clientId = addClient(ws);
        ws.data = { clientId };
        console.log(`Client connected: ${clientId}`);
      },

      message(ws: ServerWebSocket<WebSocketData>, message: string | Buffer) {
        // Handle incoming message
        const data = typeof message === "string" ? message : message.toString();
        handleMessage(ws.data.clientId, data);
      },

      close(ws: ServerWebSocket<WebSocketData>) {
        // Handle client disconnect
        const clientId = ws.data.clientId;
        console.log(`Client disconnected: ${clientId}`);

        // Auto-leave room if in one
        const result = leaveRoom(clientId);
        if (result) {
          // Note: We can't broadcast to others here since we already
          // handle this in the manager, but the manager broadcasts
          // the user_left message in the leaveRoom function
        }

        // Remove client from manager
        removeClient(clientId);
      },

      error(ws: ServerWebSocket<WebSocketData>, error: Error) {
        console.error(`WebSocket error for ${ws.data.clientId}:`, error);
      },
    },
  });

  return server;
}
