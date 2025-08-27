"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useConversations } from "@/hooks/useConversations";
import { UserSearch } from "@/components/UserSearch";
import { ConversationList } from "@/components/ConversationList";
import { MessageInput } from "@/components/MessageInput";
import { formatDistanceToNow } from "date-fns";
import { User, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import Image from "next/image";
import { API_URL } from "@/lib/utils";
import { Conversation } from "@/types";

export function ChatClient() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [showUserSearch, setShowUserSearch] = useState(false);

  const {
    conversations,
    currentConversation,
    messages,
    loading: conversationsLoading,
    messagesLoading,
    selectConversation,
    sendMessage,
    fetchConversations,
  } = useConversations();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login");
    }
  }, [user, loading, router]);

  const handleLogout = () => {
    logout();
    router.push("/auth/login");
  };

  const handleSelectUser = async (conversationId: string) => {
    // Refresh conversations to get the new one
    await fetchConversations();
    // Find and select the new conversation
    const newConversation = conversations.find((c) => c.id === conversationId);
    if (newConversation) {
      selectConversation(newConversation);
    }
  };

  const getOtherParticipant = (conversation: Conversation) => {
    return conversation?.participants?.find((p) => p.id !== user?.id);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const otherParticipant = currentConversation
    ? getOtherParticipant(currentConversation)
    : null;

  return (
    <div className="h-screen flex bg-background">
      {/* Sidebar */}
      <div className="w-1/3 bg-card border-r border-border flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-card-foreground">
              Chats
            </h1>
            <Button
              onClick={() => setShowUserSearch(true)}
              variant="ghost"
              size="sm"
              title="Start new chat"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="mt-3 flex items-center space-x-3">
            <Avatar>
              <AvatarImage src={user.avatar} alt={user.username} />
              <AvatarFallback>{user.username[0].toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium text-card-foreground">
                {user.username}
              </p>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-xs text-muted-foreground">Online</span>
              </div>
            </div>
          </div>
        </div>

        {/* Conversations List */}
        <ConversationList
          conversations={conversations}
          currentConversationId={currentConversation?.id}
          currentUserId={user.id}
          onSelectConversation={selectConversation}
          loading={conversationsLoading}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full">
        {/* Chat Header */}
        <div className="p-4 bg-background border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {otherParticipant ? (
                <>
                  <div className="relative">
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src={otherParticipant.avatar}
                        alt={otherParticipant.username}
                      />
                      <AvatarFallback>
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    {otherParticipant.isOnline && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full"></div>
                    )}
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">
                      {otherParticipant.username}
                    </h2>
                    <div className="flex items-center gap-1">
                      {otherParticipant.isOnline ? (
                        <>
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-sm text-muted-foreground">
                            Online
                          </span>
                        </>
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          Offline
                        </span>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <h2 className="text-lg font-semibold text-foreground">
                  Select a conversation
                </h2>
              )}
            </div>
            <Button onClick={handleLogout} variant="ghost" size="sm">
              Logout
            </Button>
          </div>
        </div>

        {/* Messages Area */}
        {currentConversation ? (
          <>
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messagesLoading && (
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                )}

                {!messagesLoading &&
                  messages.length > 0 &&
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.senderId === user.id
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <Card
                        className={`max-w-xs lg:max-w-md ${
                          message.senderId === user.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-background"
                        }`}
                      >
                        <CardContent className="p-3">
                          {message.imageUrl ? (
                            <Image
                              src={`${API_URL + message.imageUrl}`}
                              alt="Uploaded"
                              className="max-w-full rounded-md"
                              width={500}
                              height={500}
                            />
                          ) : (
                            <p className="text-sm">{message.content}</p>
                          )}

                          <p
                            className={`text-xs mt-1 ${
                              message.senderId === user.id
                                ? "text-primary-foreground/70"
                                : "text-muted-foreground"
                            }`}
                          >
                            {formatDistanceToNow(new Date(message.createdAt), {
                              addSuffix: true,
                            })}
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  ))}

                {!messagesLoading && messages.length === 0 && (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <p>No messages yet</p>
                      <p className="text-sm">Start the conversation!</p>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            <MessageInput
              conversationId={currentConversation.id}
              onSendMessage={sendMessage}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-muted-foreground"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium mb-2">Welcome to Chat App</h3>
              <p className="text-muted-foreground mb-4">
                Select a conversation from the sidebar or start a new one
              </p>
              <Button onClick={() => setShowUserSearch(true)}>
                Start New Chat
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* User Search Modal */}
      <UserSearch
        open={showUserSearch}
        onSelectUser={handleSelectUser}
        onClose={() => setShowUserSearch(false)}
      />
    </div>
  );
}
