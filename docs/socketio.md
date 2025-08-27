# Socket.io Events Documentation

This document outlines the Socket.io events used for real-time communication in the Chat App.

## Connection Setup

### Client Side

```javascript
import io from "socket.io-client";

const socket = io("http://localhost:5000", {
  auth: {
    token: "your-jwt-token-here",
  },
});
```

### Server Side Authentication

The server authenticates the socket connection using the JWT token:

```javascript
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  // Token verification logic
  if (isValidToken(token)) {
    socket.user = decodedUser;
    next();
  } else {
    next(new Error("Authentication error"));
  }
});
```

## Client to Server Events

### Join Conversation

Joins a specific conversation room to receive messages.

```javascript
socket.emit("joinConversation", { conversationId: "conversation-id" });
```

### Leave Conversation

Leaves a conversation room.

```javascript
socket.emit("leaveConversation", { conversationId: "conversation-id" });
```

### Typing

Indicates that the user has started typing in a conversation.

```javascript
socket.emit("typing", {
  conversationId: "conversation-id",
  userId: "user-id",
});
```

### Stop Typing

Indicates that the user has stopped typing.

```javascript
socket.emit("stopTyping", {
  conversationId: "conversation-id",
  userId: "user-id",
});
```

## Server to Client Events

### New Message

Emitted when a new message is sent in a conversation.

```javascript
socket.on("newMessage", (message) => {
  // message = {
  //   id: "message-id",
  //   content: "Hello!",
  //   type: "text", // or "image"
  //   conversationId: "conversation-id",
  //   sender: {
  //     id: "user-id",
  //     username: "johndoe",
  //     fullName: "John Doe"
  //   },
  //   createdAt: "2023-09-15T13:15:00.000Z"
  // }
  // Handle new message
});
```

### User Typing

Emitted when a user starts typing in a conversation.

```javascript
socket.on("user_typing", ({ conversationId, user }) => {
  // user = {
  //   id: "user-id",
  //   username: "johndoe",
  //   fullName: "John Doe"
  // }
  // Show typing indicator
});
```

### User Stop Typing

Emitted when a user stops typing.

```javascript
socket.on("user_stop_typing", ({ conversationId, userId }) => {
  // Hide typing indicator for this user
});
```

### User Online

Emitted when a user comes online.

```javascript
socket.on("user_online", (userId) => {
  // Update UI to show user is online
});
```

### User Offline

Emitted when a user goes offline.

```javascript
socket.on("user_offline", (userId) => {
  // Update UI to show user is offline
});
```

### Connection Error

Handles connection or authentication errors.

```javascript
socket.on("connect_error", (error) => {
  console.error("Connection error:", error.message);
  // Handle connection error
});
```

## Server Implementation Details

### Connection Management

The server maintains a mapping of user IDs to socket IDs:

```javascript
// User connections map: { userId: socketId }
const userSockets = new Map();

io.on("connection", (socket) => {
  const userId = socket.user.id;
  userSockets.set(userId, socket.id);

  // Notify others this user is online
  socket.broadcast.emit("user_online", userId);

  socket.on("disconnect", () => {
    userSockets.delete(userId);
    io.emit("user_offline", userId);
  });

  // Other event handlers...
});
```

### Conversation Rooms

Users join conversation-specific rooms to receive updates:

```javascript
socket.on("joinConversation", ({ conversationId }) => {
  socket.join(`conversation:${conversationId}`);
});

socket.on("leaveConversation", ({ conversationId }) => {
  socket.leave(`conversation:${conversationId}`);
});
```

### Broadcasting Messages

Messages are broadcast to all users in the conversation:

```javascript
// When a new message is created via API
io.to(`conversation:${conversationId}`).emit("newMessage", message);
```

### Typing Indicators

Typing events are broadcast to conversation participants:

```javascript
socket.on("typing", ({ conversationId, userId }) => {
  socket.to(`conversation:${conversationId}`).emit("user_typing", {
    conversationId,
    user: socket.user,
  });
});

socket.on("stopTyping", ({ conversationId, userId }) => {
  socket.to(`conversation:${conversationId}`).emit("user_stop_typing", {
    conversationId,
    userId,
  });
});
```

## Client-Side Implementation

### Custom Hook Example

```typescript
import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "./useAuth";

export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [online, setOnline] = useState<string[]>([]);
  const { token } = useAuth();

  useEffect(() => {
    if (!token) return;

    const socketInstance = io(process.env.NEXT_PUBLIC_SOCKET_URL!, {
      auth: { token },
    });

    socketInstance.on("connect", () => {
      console.log("Connected to Socket.io server");
    });

    socketInstance.on("user_online", (userId) => {
      setOnline((prev) => [...prev, userId]);
    });

    socketInstance.on("user_offline", (userId) => {
      setOnline((prev) => prev.filter((id) => id !== userId));
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [token]);

  return { socket, online };
}
```

### Usage in Components

```typescript
function MessageComponent({ conversationId }) {
  const { socket } = useSocket();

  // Join conversation room
  useEffect(() => {
    if (socket && conversationId) {
      socket.emit("joinConversation", { conversationId });

      return () => {
        socket.emit("leaveConversation", { conversationId });
      };
    }
  }, [socket, conversationId]);

  // Listen for new messages
  useEffect(() => {
    if (!socket) return;

    socket.on("newMessage", (message) => {
      // Add message to state
    });

    return () => {
      socket.off("newMessage");
    };
  }, [socket]);

  // Handle typing events
  const handleTyping = () => {
    socket?.emit("typing", { conversationId });
  };

  const handleStopTyping = () => {
    socket?.emit("stopTyping", { conversationId });
  };

  // Component JSX...
}
```
