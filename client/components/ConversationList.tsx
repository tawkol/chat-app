"use client";

import { formatDistanceToNow } from "date-fns";
import { User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSocket } from "@/contexts/SocketContext";
import { Conversation } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";

interface ConversationListProps {
  conversations: Conversation[];
  currentConversationId?: string;
  currentUserId: string;
  onSelectConversation: (conversation: Conversation) => void;
  loading: boolean;
}

export function ConversationList({
  conversations,
  currentConversationId,
  currentUserId,
  onSelectConversation,
  loading,
}: Readonly<ConversationListProps>) {
  const { onlineUsers, typingUsers } = useSocket();

  const getOtherParticipant = (conversation: Conversation) => {
    return conversation.participants?.find((p) => p.id !== currentUserId);
  };

  const isUserOnline = (userId: string) => {
    return onlineUsers.includes(userId);
  };

  const isUserTyping = (conversationId: string) => {
    return typingUsers[conversationId]?.length > 0;
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center text-muted-foreground">
          <p>No conversations yet.</p>
          <p className="text-sm">Start a new chat!</p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1">
      <div className="space-y-1 p-2">
        {conversations.map((conversation) => {
          const otherParticipant = getOtherParticipant(conversation);
          const isSelected = conversation.id === currentConversationId;
          const isOnline =
            otherParticipant && isUserOnline(otherParticipant.id);
          const isTyping = isUserTyping(conversation.id);

          return (
            <Card
              key={conversation.id}
              className={cn(
                "p-3 cursor-pointer hover:bg-muted/50 transition-colors border-0 shadow-none",
                isSelected && "bg-muted"
              )}
              onClick={() => onSelectConversation(conversation)}
            >
              <div className="flex items-center space-x-3">
                <div className="relative flex-shrink-0">
                  <Avatar>
                    <AvatarImage
                      src={otherParticipant?.avatar}
                      alt={otherParticipant?.username}
                    />
                    <AvatarFallback>
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  {isOnline && (
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-background rounded-full"></div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium truncate">
                      {otherParticipant?.username || "Unknown User"}
                    </p>
                    {conversation.lastMessage && (
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(
                          new Date(conversation.lastMessage.createdAt),
                          { addSuffix: true }
                        )}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground truncate flex-1">
                      {isTyping ? (
                        <span className="italic text-primary">Typing...</span>
                      ) : conversation.lastMessage ? (
                        conversation.lastMessage.type === "image" ? (
                          <span className="flex items-center gap-1">
                            📷 Photo
                          </span>
                        ) : (
                          conversation.lastMessage.content
                        )
                      ) : (
                        "No messages yet"
                      )}
                    </p>
                    {isOnline && (
                      <Badge variant="secondary" className="text-xs ml-2">
                        Online
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </ScrollArea>
  );
}
