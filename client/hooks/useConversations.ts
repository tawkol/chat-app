import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useSocket } from "@/contexts/SocketContext";
import { Conversation, Message } from "@/types";

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const { socket, joinConversation, leaveConversation } = useSocket();

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message: Message) => {
      setMessages((prev) => [...prev, message]);
      // Update conversation's last message
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === message.conversationId
            ? { ...conv, lastMessage: message, updatedAt: message.createdAt }
            : conv
        )
      );
    };

    socket.on("newMessage", handleNewMessage);
    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [socket]);

  const fetchConversations = async () => {
    setLoading(true);
    try {
      const response = await api.get("/conversations");
      setConversations(response.data.conversations);
    } catch (error) {
      console.error("Failed to fetch conversations:", error);
    } finally {
      setLoading(false);
    }
  };

  const selectConversation = async (conversation: Conversation) => {
    if (currentConversation) {
      leaveConversation(currentConversation.id);
    }

    setCurrentConversation(conversation);
    joinConversation(conversation.id);

    setMessagesLoading(true);
    try {
      const response = await api.get(`/conversations/${conversation.id}`);
      setMessages(response.data.messages);
    } catch (error) {
      console.error("Failed to fetch messages:", error);
    } finally {
      setMessagesLoading(false);
    }
  };

  const sendMessage = async (
    content: string,
    type: "text" | "image" = "text"
  ) => {
    if (!currentConversation) return;

    try {
      if (type === "text") {
        await api.post("/messages", {
          conversationId: currentConversation.id,
          content,
          type,
        });
      }
      // Image messages would be handled differently with file upload
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  return {
    conversations,
    currentConversation,
    messages,
    loading,
    messagesLoading,
    fetchConversations,
    selectConversation,
    sendMessage,
  };
}
