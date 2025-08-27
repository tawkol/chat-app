import express from "express";
import multer from "multer";
import fs from "fs";
import prisma from "../config/database.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Create uploads directory if it doesn't exist
import { dirname, join, extname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const uploadsDir = join(__dirname, "../../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const extension = extname(file.originalname);
    cb(null, `image-${uniqueSuffix}${extension}`);
  },
});

const fileFilter = (req, file, cb) => {
  // Allow only image files
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB default
  },
});

// Send text message
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { conversationId, content } = req.body;

    if (!conversationId || !content?.trim()) {
      return res
        .status(400)
        .json({ error: "Conversation ID and content are required" });
    }

    // Verify user is participant in conversation
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        participants: {
          some: {
            userId: req.user.id,
          },
        },
      },
    });

    if (!conversation) {
      return res
        .status(404)
        .json({ error: "Conversation not found or access denied" });
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        content: content.trim(),
        messageType: "TEXT",
        senderId: req.user.id,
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

    // Emit socket event for real-time updates
    const io = req.app.get("io");
    if (io) {
      io.to(`conversation_${conversationId}`).emit("newMessage", message);
    }

    res.status(201).json({ message });
  } catch (error) {
    console.error("Send message error:", error);
    res.status(500).json({ error: "Failed to send message" });
  }
});

// Send image message
router.post(
  "/image",
  authenticateToken,
  upload.single("image"),
  async (req, res) => {
    try {
      const { conversationId } = req.body;

      if (!conversationId) {
        return res.status(400).json({ error: "Conversation ID is required" });
      }

      if (!req.file) {
        return res.status(400).json({ error: "Image file is required" });
      }

      // Verify user is participant in conversation
      const conversation = await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          participants: {
            some: {
              userId: req.user.id,
            },
          },
        },
      });

      if (!conversation) {
        // Delete uploaded file if conversation not found
        fs.unlinkSync(req.file.path);
        return res
          .status(404)
          .json({ error: "Conversation not found or access denied" });
      }

      // Create image message
      const imageUrl = `/uploads/${req.file.filename}`;

      const message = await prisma.message.create({
        data: {
          imageUrl,
          messageType: "IMAGE",
          senderId: req.user.id,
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

      // Emit socket event for real-time updates
      const io = req.app.get("io");
      if (io) {
        io.to(`conversation_${conversationId}`).emit("newMessage", message);
      }

      res.status(201).json({ message });
    } catch (error) {
      // Delete uploaded file on error
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }

      console.error("Send image error:", error);
      res.status(500).json({ error: "Failed to send image" });
    }
  }
);

// Get messages for a conversation (with pagination)
router.get("/:conversationId", authenticateToken, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Verify user is participant in conversation
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        participants: {
          some: {
            userId: req.user.id,
          },
        },
      },
    });

    if (!conversation) {
      return res
        .status(404)
        .json({ error: "Conversation not found or access denied" });
    }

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
      skip: (page - 1) * parseInt(limit),
      take: parseInt(limit),
    });

    res.json({
      messages: messages.reverse(), // Reverse to show oldest first
      hasMore: messages.length === parseInt(limit),
    });
  } catch (error) {
    console.error("Get messages error:", error);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

// Error handling for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ error: "File too large" });
    }
  }

  if (error.message === "Only image files are allowed") {
    return res.status(400).json({ error: "Only image files are allowed" });
  }

  next(error);
});

export default router;
