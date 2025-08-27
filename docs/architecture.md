# Chat App Architecture

This document provides an overview of the architecture of the Chat App, explaining the design choices and how the different components work together.

## System Overview

The Chat App is a full-stack application with these main components:

1. **Next.js Frontend**: A modern React application built with Next.js 15 App Router
2. **Express Backend**: RESTful API for CRUD operations and authentication
3. **Socket.io**: Real-time communication layer for instant messaging
4. **PostgreSQL Database**: Persistent data storage with Prisma ORM

## Architecture Diagram

```
┌─────────────────┐     HTTP/WebSocket    ┌─────────────────┐    SQL    ┌─────────────────┐
│                 │◄────────────────────►│                 │◄─────────►│                 │
│  Next.js Client │                      │  Express Server  │           │   PostgreSQL    │
│                 │                      │                 │           │   Database      │
└─────────────────┘                      └─────────────────┘           └─────────────────┘
        │                                        │
        │                                        │
        │                                        │
        ▼                                        ▼
┌─────────────────┐                     ┌─────────────────┐
│  Socket.io      │◄───WebSocket───────►│  Socket.io      │
│  Client         │                     │  Server         │
└─────────────────┘                     └─────────────────┘
```

## Frontend Architecture

### App Structure

The frontend follows Next.js 15 App Router structure:

```
app/
├── (auth)/              # Authentication routes
│   ├── login/          # Login page
│   ├── register/       # Registration page
│   └── layout.tsx      # Auth layout
├── conversations/       # Chat conversation routes
│   ├── [id]/           # Individual conversation page
│   └── page.tsx        # Conversations list page
├── layout.tsx           # Root layout
└── page.tsx             # Homepage
```

### Components Architecture

The component structure follows a modular approach:

```
components/
├── auth/               # Authentication components
├── chat/               # Chat interface components
│   ├── ConversationList.tsx
│   ├── ConversationItem.tsx
│   ├── MessageThread.tsx
│   ├── Message.tsx
│   ├── MessageInput.tsx
│   └── TypingIndicator.tsx
├── ui/                 # ShadCN UI components
└── providers.tsx       # Context providers
```

### State Management

The app uses React Context for global state management:

- `AuthContext`: Manages user authentication state
- `SocketContext`: Manages Socket.io connection and events

## Backend Architecture

### API Structure

The backend follows a modular structure:

```
src/
├── config/             # Configuration
├── middleware/         # Express middleware
│   ├── auth.js         # Authentication middleware
│   └── upload.js       # File upload middleware
├── routes/             # API routes
│   ├── auth.js         # Authentication endpoints
│   ├── users.js        # User endpoints
│   ├── conversations.js # Conversation endpoints
│   └── messages.js     # Message endpoints
├── socket/             # Socket.io handlers
│   ├── index.js        # Socket setup and connection handling
│   ├── auth.js         # Socket authentication
│   └── events.js       # Socket event handlers
└── server.js           # Main server file
```

### Database Schema

The Prisma schema defines the following models:

```prisma
model User {
  id            String         @id @default(cuid())
  username      String         @unique
  email         String         @unique
  password      String
  fullName      String
  avatar        String?
  messages      Message[]
  conversations ConversationParticipant[]
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
}

model Conversation {
  id           String                   @id @default(cuid())
  name         String?
  participants ConversationParticipant[]
  messages     Message[]
  createdAt    DateTime                 @default(now())
  updatedAt    DateTime                 @updatedAt
}

model ConversationParticipant {
  userId         String
  conversationId String
  user           User         @relation(fields: [userId], references: [id])
  conversation   Conversation @relation(fields: [conversationId], references: [id])

  @@id([userId, conversationId])
}

model Message {
  id             String       @id @default(cuid())
  content        String
  type           String       @default("text")
  conversationId String
  senderId       String
  conversation   Conversation @relation(fields: [conversationId], references: [id])
  sender         User         @relation(fields: [senderId], references: [id])
  createdAt      DateTime     @default(now())
}
```

## Communication Flow

### Authentication Flow

1. User submits login credentials to `/api/auth/login`
2. Server validates credentials and returns JWT token
3. Client stores token in localStorage/cookies
4. Client includes token in subsequent API requests
5. Socket.io connection includes token in auth object

### Messaging Flow

#### REST API Flow (Persistent Messages)

1. User sends message via `/api/messages` endpoint
2. Server stores message in database
3. Server emits Socket.io event with message data
4. Client receives message via Socket.io event

#### Real-time Communication Flow

1. User joins a conversation room via Socket.io
2. User types message and triggers typing indicator
3. Other users see typing indicator in real-time
4. User sends message which is stored via REST API
5. Message is broadcast to all users in the conversation
6. Clients update UI with new message in real-time

### File Upload Flow

1. User selects image file in MessageInput component
2. Image is previewed in the UI
3. On submit, image is uploaded to `/api/messages/image`
4. Server saves file to disk using Multer middleware
5. Server stores file path in database and returns message object
6. Server emits Socket.io event with image message data
7. Clients receive image message and render it

## Security Considerations

### Authentication & Authorization

- JWT tokens for secure authentication
- Password hashing with bcrypt
- Token-based Socket.io authentication
- Protected API routes with middleware

### File Upload Security

- File type validation (images only)
- File size limits (5MB max)
- Secure file storage outside public web root
- Random file naming to prevent overwrites

## Performance Optimizations

### Frontend

- React component memoization
- Optimistic UI updates for messages
- Efficient Socket.io event handling
- Image optimization with Next.js Image component

### Backend

- Connection pooling for database
- Efficient Socket.io room management
- Rate limiting for API endpoints
- Pagination for message history

## Deployment Architecture

### Frontend Deployment

- Vercel for Next.js deployment
- Edge caching for static assets
- Environment variables for configuration

### Backend Deployment

- Node.js server on cloud provider (e.g., AWS, Heroku)
- PostgreSQL database on cloud provider or managed service
- Environment variables for configuration
- CORS configuration for secure cross-origin requests

## Conclusion

The Chat App architecture provides a scalable and maintainable foundation for real-time messaging with modern web technologies. The separation of concerns between REST API and Socket.io enables both persistent data storage and real-time interactions, while the component-based frontend architecture allows for easy extension and customization.
