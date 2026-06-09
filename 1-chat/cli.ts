#!/usr/bin/env bun
/**
 * Interactive CLI Chat Client
 * 
 * Usage: bun cli.ts [--server ws://localhost:3000] [--username YourName] [--room RoomName]
 * 
 * Commands:
 *   /join <room>   - Join or switch to a room
 *   /leave         - Leave current room
 *   /rooms         - List all available rooms
 *   /help          - Show help message
 *   /quit          - Exit the application
 *   <message>      - Send message to current room
 */

import type { ClientMessage, ServerMessage } from "./src/types";
import * as readline from "readline";

// Configuration
interface Config {
  serverUrl: string;
  username: string | null;
  roomName: string | null;
}

// Parse command line arguments
function parseArgs(): Config {
  const args = process.argv.slice(2);
  const config: Config = {
    serverUrl: "ws://localhost:3000",
    username: null,
    roomName: null,
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--server" && args[i + 1]) {
      config.serverUrl = args[++i];
    } else if (args[i] === "--username" && args[i + 1]) {
      config.username = args[++i];
    } else if (args[i] === "--room" && args[i + 1]) {
      config.roomName = args[++i];
    }
  }

  return config;
}

// Terminal colors (basic ANSI codes)
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  gray: "\x1b[90m",
};

// Format timestamp
function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const seconds = date.getSeconds().toString().padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

// CLI Client class
class ChatClient {
  private ws: WebSocket | null = null;
  private config: Config;
  private currentRoom: string | null = null;
  private rl: readline.Interface;
  private connected = false;

  constructor(config: Config) {
    this.config = config;
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: "",
    });

    this.setupReadline();
  }

  private setupReadline() {
    this.rl.on("line", (line: string) => {
      const trimmed = line.trim();
      if (!trimmed) {
        this.showPrompt();
        return;
      }

      if (trimmed.startsWith("/")) {
        this.handleCommand(trimmed);
      } else {
        this.sendMessage(trimmed);
      }
      this.showPrompt();
    });

    this.rl.on("SIGINT", () => {
      this.quit();
    });
  }

  private handleCommand(command: string) {
    const parts = command.split(" ");
    const cmd = parts[0].toLowerCase();

    switch (cmd) {
      case "/join":
        if (parts.length < 2) {
          this.error("Usage: /join <room>");
        } else {
          this.joinRoom(parts[1]);
        }
        break;

      case "/leave":
        this.leaveRoom();
        break;

      case "/rooms":
        this.listRooms();
        break;

      case "/help":
        this.showHelp();
        break;

      case "/quit":
      case "/exit":
        this.quit();
        break;

      default:
        this.error(`Unknown command: ${cmd}. Type /help for available commands.`);
    }
  }

  private showHelp() {
    console.log(`
${colors.cyan}${colors.bright}Available Commands:${colors.reset}
  ${colors.yellow}/join <room>${colors.reset}  - Join or switch to a room
  ${colors.yellow}/leave${colors.reset}        - Leave current room
  ${colors.yellow}/rooms${colors.reset}        - List all available rooms
  ${colors.yellow}/help${colors.reset}         - Show this help message
  ${colors.yellow}/quit${colors.reset}         - Exit the application

${colors.cyan}Sending Messages:${colors.reset}
  Type any text and press Enter to send a message to your current room.
`);
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.info(`Connecting to ${this.config.serverUrl}...`);
        this.ws = new WebSocket(this.config.serverUrl);

        this.ws.onopen = () => {
          this.connected = true;
          this.success("Connected to server!");
          this.showHelp();
          
          // Auto-join room if specified
          if (this.config.roomName && this.config.username) {
            this.joinRoom(this.config.roomName);
          } else {
            this.info("Type /help for available commands");
          }
          
          this.showPrompt();
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleServerMessage(JSON.parse(event.data.toString()));
        };

        this.ws.onerror = (error) => {
          this.error("WebSocket error occurred");
          reject(error);
        };

        this.ws.onclose = () => {
          this.connected = false;
          this.warn("Connection closed");
          process.exit(0);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  private handleServerMessage(message: ServerMessage) {
    // Clear current line
    readline.clearLine(process.stdout, 0);
    readline.cursorTo(process.stdout, 0);

    switch (message.type) {
      case "room_joined":
        this.currentRoom = message.roomName;
        this.success(`Joined room: ${colors.bright}${message.roomName}${colors.reset}`);
        
        if (message.history.length > 0) {
          console.log(`${colors.gray}--- Message History (${message.history.length} messages) ---${colors.reset}`);
          message.history.forEach((msg) => {
            const time = formatTime(msg.timestamp);
            console.log(
              `${colors.gray}[${time}]${colors.reset} ` +
              `${colors.magenta}${msg.username}${colors.reset}: ${msg.content}`
            );
          });
          console.log(`${colors.gray}--- End of History ---${colors.reset}`);
        }
        break;

      case "room_left":
        this.currentRoom = null;
        this.info(`Left room: ${message.roomName}`);
        break;

      case "new_message":
        const time = formatTime(message.timestamp);
        console.log(
          `${colors.gray}[${time}]${colors.reset} ` +
          `${colors.magenta}${message.username}${colors.reset}: ${message.content}`
        );
        break;

      case "user_joined":
        console.log(
          `${colors.green}→${colors.reset} ${colors.dim}${message.username} joined ${message.roomName}${colors.reset}`
        );
        break;

      case "user_left":
        console.log(
          `${colors.yellow}←${colors.reset} ${colors.dim}${message.username} left ${message.roomName}${colors.reset}`
        );
        break;

      case "rooms_list":
        console.log(`\n${colors.cyan}${colors.bright}Available Rooms:${colors.reset}`);
        if (message.rooms.length === 0) {
          console.log("  No rooms available");
        } else {
          message.rooms.forEach((room) => {
            const created = new Date(room.createdAt).toLocaleString();
            console.log(
              `  ${colors.bright}${room.name}${colors.reset} - ` +
              `${room.userCount} user${room.userCount !== 1 ? "s" : ""} ` +
              `${colors.gray}(created: ${created})${colors.reset}`
            );
          });
        }
        console.log();
        break;

      case "error":
        this.error(message.message);
        break;
    }

    this.showPrompt();
  }

  private send(message: ClientMessage) {
    if (!this.ws || !this.connected) {
      this.error("Not connected to server");
      return;
    }
    this.ws.send(JSON.stringify(message));
  }

  private joinRoom(roomName: string) {
    if (!this.config.username) {
      // Prompt for username
      this.rl.question("Enter your username: ", (username) => {
        username = username.trim();
        if (!username) {
          this.error("Username cannot be empty");
          this.showPrompt();
          return;
        }
        if (username.length > 50) {
          this.error("Username too long (max 50 characters)");
          this.showPrompt();
          return;
        }
        this.config.username = username;
        this.joinRoom(roomName);
      });
      return;
    }

    if (roomName.length > 50) {
      this.error("Room name too long (max 50 characters)");
      return;
    }

    this.send({
      type: "join_room",
      roomName,
      username: this.config.username,
    });
  }

  private leaveRoom() {
    if (!this.currentRoom) {
      this.error("You are not in a room");
      return;
    }
    this.send({ type: "leave_room" });
  }

  private sendMessage(content: string) {
    if (!this.currentRoom) {
      this.error("You must join a room first. Use /join <room>");
      return;
    }

    if (content.length > 1000) {
      this.error("Message too long (max 1000 characters)");
      return;
    }

    this.send({
      type: "send_message",
      content,
    });
  }

  private listRooms() {
    this.send({ type: "list_rooms" });
  }

  private showPrompt() {
    const roomInfo = this.currentRoom
      ? `${colors.cyan}${this.currentRoom}${colors.reset}`
      : `${colors.dim}no room${colors.reset}`;
    const username = this.config.username || "guest";
    process.stdout.write(`[${roomInfo}] ${username}> `);
  }

  private info(message: string) {
    console.log(`${colors.blue}ℹ${colors.reset} ${message}`);
  }

  private success(message: string) {
    console.log(`${colors.green}✓${colors.reset} ${message}`);
  }

  private warn(message: string) {
    console.log(`${colors.yellow}⚠${colors.reset} ${message}`);
  }

  private error(message: string) {
    console.log(`${colors.red}✗${colors.reset} ${message}`);
  }

  private quit() {
    console.log("\nGoodbye!");
    if (this.ws && this.connected) {
      this.ws.close();
    }
    this.rl.close();
    process.exit(0);
  }
}

// Main
async function main() {
  console.log(`${colors.bright}${colors.cyan}=== Chat Client ===${colors.reset}\n`);
  
  const config = parseArgs();
  const client = new ChatClient(config);

  try {
    await client.connect();
  } catch (error) {
    console.error(`${colors.red}Failed to connect:${colors.reset}`, error);
    process.exit(1);
  }
}

main();
