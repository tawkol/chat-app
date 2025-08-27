export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  content: string;
  type: "text" | "image";
  imageUrl?: string;
  senderId: string;
  conversationId: string;
  createdAt: string;
  updatedAt: string;
  sender: {
    id: string;
    username: string;
    avatar?: string;
  };
}

export interface Conversation {
  id: string;
  createdAt: string;
  updatedAt: string;
  participants: User[];
  lastMessage?: Message;
  unreadCount?: number;
}

export interface ConversationParticipant {
  id: string;
  userId: string;
  conversationId: string;
  joinedAt: string;
  user: User;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (
    username: string,
    email: string,
    password: string
  ) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

export interface SocketContextType {
  socket: any | null;
  sendMessage: (
    conversationId: string,
    content: string,
    type?: "text" | "image"
  ) => void;
  joinConversation: (conversationId: string) => void;
  leaveConversation: (conversationId: string) => void;
  onlineUsers: string[];
  typingUsers: { [conversationId: string]: string[] };
  startTyping: (conversationId: string) => void;
  stopTyping: (conversationId: string) => void;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
