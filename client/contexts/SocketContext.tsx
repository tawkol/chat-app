"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
} from "react";
import { io, Socket } from "socket.io-client";
import Cookies from "js-cookie";
import { useAuth } from "./AuthContext";
import { WS_URL } from "@/lib/utils";
import { SocketContextType } from "@/types";

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export function SocketProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [typingUsers, setTypingUsers] = useState<{
    [conversationId: string]: string[];
  }>({});
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      const token = Cookies.get("token");
      const newSocket = io(WS_URL, {
        auth: { token },
      });

      newSocket.on("connect", () => {
        console.log("Connected to socket server");
      });

      newSocket.on("userOnline", (userId: string) => {
        setOnlineUsers((prev) => [
          ...prev.filter((id) => id !== userId),
          userId,
        ]);
      });

      newSocket.on("userOffline", (userId: string) => {
        setOnlineUsers((prev) => prev.filter((id) => id !== userId));
      });

      newSocket.on(
        "userTyping",
        ({
          conversationId,
          userId,
        }: {
          conversationId: string;
          userId: string;
        }) => {
          setTypingUsers((prev) => ({
            ...prev,
            [conversationId]: [
              ...(prev[conversationId] || []).filter((id) => id !== userId),
              userId,
            ],
          }));
        }
      );

      newSocket.on(
        "userStoppedTyping",
        ({
          conversationId,
          userId,
        }: {
          conversationId: string;
          userId: string;
        }) => {
          setTypingUsers((prev) => ({
            ...prev,
            [conversationId]: (prev[conversationId] || []).filter(
              (id) => id !== userId
            ),
          }));
        }
      );

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, [user]);

  const sendMessage = (
    conversationId: string,
    content: string,
    type: "text" | "image" = "text"
  ) => {
    if (socket) {
      socket.emit("sendMessage", { conversationId, content, type });
    }
  };

  const joinConversation = (conversationId: string) => {
    if (socket) {
      socket.emit("joinConversation", conversationId);
    }
  };

  const leaveConversation = (conversationId: string) => {
    if (socket) {
      socket.emit("leaveConversation", conversationId);
    }
  };

  const startTyping = (conversationId: string) => {
    if (socket) {
      socket.emit("typing", { conversationId });
    }
  };

  const stopTyping = (conversationId: string) => {
    if (socket) {
      socket.emit("stopTyping", { conversationId });
    }
  };

  const contextValue = useMemo(
    () => ({
      socket,
      sendMessage,
      joinConversation,
      leaveConversation,
      onlineUsers,
      typingUsers,
      startTyping,
      stopTyping,
    }),
    [
      socket,
      sendMessage,
      joinConversation,
      leaveConversation,
      onlineUsers,
      typingUsers,
      startTyping,
      stopTyping,
    ]
  );

  return (
    <SocketContext.Provider value={contextValue}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
}
