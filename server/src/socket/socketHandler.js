import jwt from "jsonwebtoken";
import prisma from "../config/database.js";

// Store connected users
const connectedUsers = new Map();

const socketHandler = (io) => {
  // Authentication middleware for socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Authentication error"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          username: true,
          email: true,
          avatar: true,
        },
      });

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.userId = user.id;
      socket.user = user;
      next();
    } catch (error) {
      console.error("Socket authentication error:", error);
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", async (socket) => {
    console.log(
      `✅ User ${socket.user.username} connected (ID: ${socket.userId})`
    );

    // Store user connection
    connectedUsers.set(socket.userId, {
      socketId: socket.id,
      user: socket.user,
      lastSeen: new Date(),
    });

    // Update user online status
    await prisma.user.update({
      where: { id: socket.userId },
      data: { isOnline: true, lastSeen: new Date() },
    });

    // Join user to their personal room
    socket.join(`user_${socket.userId}`);

    // Get user's conversations and join those rooms
    const userConversations = await prisma.conversationParticipant.findMany({
      where: { userId: socket.userId },
      select: { conversationId: true },
    });

    userConversations.forEach((conv) => {
      socket.join(`conversation_${conv.conversationId}`);
    });

    // Notify other users that this user is online
    socket.broadcast.emit("user_online", {
      userId: socket.userId,
      user: socket.user,
    });

    // Handle joining a conversation
    socket.on("joinConversation", async (conversationId) => {
      try {
        // Verify user is participant
        const participant = await prisma.conversationParticipant.findFirst({
          where: {
            userId: socket.userId,
            conversationId,
          },
        });

        if (participant) {
          socket.join(`conversation_${conversationId}`);
          // console.log(
          //   `User ${socket.user.username} joined conversation ${conversationId}`
          // );
        }
      } catch (error) {
        console.error("Join conversation error:", error);
      }
    });

    // Handle leaving a conversation
    socket.on("leaveConversation", (conversationId) => {
      socket.leave(`conversation_${conversationId}`);
      // console.log(
      //   `User ${socket.user.username} left conversation ${conversationId}`
      // );
    });

    // Handle sending messages
    socket.on("send_message", async (data) => {
      try {
        const {
          conversationId,
          content,
          messageType = "TEXT",
          imageUrl,
        } = data;

        // Verify user is participant
        const participant = await prisma.conversationParticipant.findFirst({
          where: {
            userId: socket.userId,
            conversationId,
          },
        });

        if (!participant) {
          socket.emit("error", { message: "Access denied to conversation" });
          return;
        }

        // Create message in database
        const message = await prisma.message.create({
          data: {
            content: content || null,
            messageType,
            imageUrl: imageUrl || null,
            senderId: socket.userId,
            conversationId,
          },
          include: {
            sender: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
        });

        // Update conversation timestamp
        await prisma.conversation.update({
          where: { id: conversationId },
          data: { updatedAt: new Date() },
        });

        // Emit message to all participants in the conversation
        io.to(`conversation_${conversationId}`).emit("newMessage", message);

        // Send push notification to offline users (if needed)
        const otherParticipants = await prisma.conversationParticipant.findMany(
          {
            where: {
              conversationId,
              userId: { not: socket.userId },
            },
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  isOnline: true,
                },
              },
            },
          }
        );

        // Notify offline users about new message
        otherParticipants.forEach((participant) => {
          if (!participant.user.isOnline) {
            // Here you could implement push notifications
            // console.log(
            //   `User ${participant.user.username} is offline, could send push notification`
            // );
          }
        });
      } catch (error) {
        console.error("Send message error:", error);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // Handle typing indicators
    socket.on("typing", (data) => {
      const { conversationId } = data;
      socket.to(`conversation_${conversationId}`).emit("user_typing", {
        userId: socket.userId,
        username: socket.user.username,
        conversationId,
      });
    });

    socket.on("stopTyping", (data) => {
      const { conversationId } = data;
      socket.to(`conversation_${conversationId}`).emit("user_stop_typing", {
        userId: socket.userId,
        conversationId,
      });
    });

    // Handle message read status
    socket.on("mark_messages_read", async (data) => {
      try {
        const { conversationId } = data;

        // Update last read timestamp for user in conversation
        await prisma.conversationParticipant.update({
          where: {
            userId_conversationId: {
              userId: socket.userId,
              conversationId,
            },
          },
          data: {
            lastReadAt: new Date(),
          },
        });

        // Notify other participants
        socket.to(`conversation_${conversationId}`).emit("messages_read", {
          userId: socket.userId,
          conversationId,
          readAt: new Date(),
        });
      } catch (error) {
        console.error("Mark messages read error:", error);
      }
    });

    // Handle disconnect
    socket.on("disconnect", async () => {
      console.log(`❌ User ${socket.user.username} disconnected`);

      // Remove from connected users
      connectedUsers.delete(socket.userId);

      // Update user offline status
      await prisma.user.update({
        where: { id: socket.userId },
        data: { isOnline: false, lastSeen: new Date() },
      });

      // Notify other users that this user is offline
      socket.broadcast.emit("user_offline", {
        userId: socket.userId,
        lastSeen: new Date(),
      });
    });

    // Handle connection errors
    socket.on("error", (error) => {
      console.error("Socket error:", error);
    });
  });

  // Periodic cleanup of stale connections
  setInterval(() => {
    const now = new Date();
    connectedUsers.forEach((connection, userId) => {
      const timeDiff = now - connection.lastSeen;
      if (timeDiff > 5 * 60 * 1000) {
        // 5 minutes
        connectedUsers.delete(userId);
      }
    });
  }, 60000); // Check every minute
};

export default socketHandler;
