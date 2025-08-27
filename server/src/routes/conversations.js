import express from "express";
import prisma from "../config/database.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Get all conversations for current user
router.get("/", authenticateToken, async (req, res) => {
  try {
    const conversations = await prisma.conversation.findMany({
      where: {
        participants: {
          some: {
            userId: req.user.id,
          },
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                isOnline: true,
                lastSeen: true,
              },
            },
          },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: {
            sender: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    // Format conversations for frontend
    const formattedConversations = conversations.map((conversation) => {
      const lastMessage = conversation.messages[0] || null;

      return {
        id: conversation.id,
        participants: conversation.participants.map((p) => ({
          id: p.user.id,
          username: p.user.username,
          email: "", // Not included in select
          avatar: p.user.avatar,
          isOnline: p.user.isOnline,
          lastSeen: p.user.lastSeen,
          createdAt: "", // Not included in select
          updatedAt: "", // Not included in select
        })),
        lastMessage: lastMessage
          ? {
              id: lastMessage.id,
              content: lastMessage.content,
              type: lastMessage.messageType.toLowerCase(),
              senderId: lastMessage.senderId,
              conversationId: lastMessage.conversationId,
              createdAt: lastMessage.createdAt,
              updatedAt: lastMessage.updatedAt,
              sender: lastMessage.sender,
            }
          : null,
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
        unreadCount: 0, // We'll implement this later
      };
    });

    res.json({ conversations: formattedConversations });
  } catch (error) {
    console.error("Get conversations error:", error);
    res.status(500).json({ error: "Failed to fetch conversations" });
  }
});

// Create or get existing conversation
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { participantId } = req.body;
    console.log(`Creating conversation with participant ID: ${participantId}`);

    if (!participantId) {
      return res.status(400).json({ error: "Participant ID is required" });
    }

    if (participantId === req.user.id) {
      return res
        .status(400)
        .json({ error: "Cannot create conversation with yourself" });
    }

    // Check if participant exists
    const participant = await prisma.user.findUnique({
      where: { id: participantId },
      select: {
        id: true,
        username: true,
        avatar: true,
        isOnline: true,
        lastSeen: true,
      },
    });

    if (!participant) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if conversation already exists
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        participants: {
          every: {
            userId: { in: [req.user.id, participantId] },
          },
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                isOnline: true,
                lastSeen: true,
              },
            },
          },
        },
      },
    });

    if (existingConversation) {
      return res.json({
        conversation: {
          id: existingConversation.id,
          participants: existingConversation.participants.map((p) => ({
            id: p.user.id,
            username: p.user.username,
            email: "", // Not included in select
            avatar: p.user.avatar,
            isOnline: p.user.isOnline,
            lastSeen: p.user.lastSeen,
            createdAt: "", // Not included in select
            updatedAt: "", // Not included in select
          })),
          createdAt: existingConversation.createdAt,
          updatedAt: existingConversation.updatedAt,
        },
      });
    }

    // Create new conversation
    const conversation = await prisma.conversation.create({
      data: {
        participants: {
          create: [{ userId: req.user.id }, { userId: participantId }],
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                isOnline: true,
                lastSeen: true,
              },
            },
          },
        },
      },
    });

    res.status(201).json({
      conversation: {
        id: conversation.id,
        participants: conversation.participants.map((p) => ({
          id: p.user.id,
          username: p.user.username,
          email: "", // Not included in select
          avatar: p.user.avatar,
          isOnline: p.user.isOnline,
          lastSeen: p.user.lastSeen,
          createdAt: "", // Not included in select
          updatedAt: "", // Not included in select
        })),
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
      },
    });
  } catch (error) {
    console.error("Create conversation error:", error);
    res.status(500).json({ error: "Failed to create conversation" });
  }
});

// Get conversation by ID with messages
router.get("/:conversationId", authenticateToken, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Check if user is participant
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        participants: {
          some: {
            userId: req.user.id,
          },
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                isOnline: true,
                lastSeen: true,
              },
            },
          },
        },
      },
    });

    if (!conversation) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    // Get messages with pagination
    const messages = await prisma.message.findMany({
      where: { conversationId },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: parseInt(limit),
    });

    const otherParticipant = conversation.participants.find(
      (p) => p.userId !== req.user.id
    );

    res.json({
      conversation: {
        id: conversation.id,
        participant: otherParticipant ? otherParticipant.user : null,
        createdAt: conversation.createdAt,
      },
      messages: messages.reverse(), // Reverse to show oldest first
    });
  } catch (error) {
    console.error("Get conversation error:", error);
    res.status(500).json({ error: "Failed to fetch conversation" });
  }
});

export default router;
