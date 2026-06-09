// Simple WebSocket test client
const ws = new WebSocket("ws://localhost:3000");

ws.onopen = () => {
  console.log("✓ Connected to server");
  
  // Join a room
  console.log("\n→ Joining room 'general' as 'TestUser'");
  ws.send(JSON.stringify({
    type: "join_room",
    roomName: "general",
    username: "TestUser"
  }));
  
  // Send a message after a short delay
  setTimeout(() => {
    console.log("→ Sending message");
    ws.send(JSON.stringify({
      type: "send_message",
      content: "Hello from test client!"
    }));
  }, 500);
  
  // List rooms
  setTimeout(() => {
    console.log("→ Requesting room list");
    ws.send(JSON.stringify({
      type: "list_rooms"
    }));
  }, 1000);
  
  // Leave room and close
  setTimeout(() => {
    console.log("→ Leaving room");
    ws.send(JSON.stringify({
      type: "leave_room"
    }));
    
    setTimeout(() => {
      console.log("\n✓ Test completed");
      ws.close();
      process.exit(0);
    }, 500);
  }, 1500);
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data.toString());
  console.log("← Received:", JSON.stringify(data, null, 2));
};

ws.onerror = (error) => {
  console.error("✗ WebSocket error:", error);
  process.exit(1);
};

ws.onclose = () => {
  console.log("✓ Connection closed");
};
