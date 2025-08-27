# Chat App Server

Backend server for the Chat App - providing REST API and Socket.io real-time communication.

## Features

- RESTful API for user authentication, conversations, and messages
- Real-time communication with Socket.io
- File uploads for images
- JWT authentication
- PostgreSQL database with Prisma ORM

## Quick Start

1. **Install dependencies**

```bash
pnpm install
```

2. **Set up environment variables**
   Create a `.env` file:

```
DATABASE_URL=postgresql://user:password@localhost:5432/chatapp
JWT_SECRET=your_jwt_secret
PORT=5000
CLIENT_URL=http://localhost:3000
```

3. **Set up the database**

```bash
npx prisma migrate dev
```

4. **Start the development server**

```bash
pnpm dev
```

5. **Run in production**

```bash
pnpm build
pnpm start
```

## Project Structure

```
server/
├── prisma/             # Prisma schema and migrations
│   └── schema.prisma   # Database schema
├── src/                # Source code
│   ├── config/         # Configuration
│   ├── middleware/     # Express middleware
│   ├── routes/         # API routes
│   ├── socket/         # Socket.io handlers
│   └── server.js       # Main server file
├── uploads/            # Uploaded files
└── .env                # Environment variables
```

## API Routes

- **Authentication**

  - POST `/api/auth/register` - Register a new user
  - POST `/api/auth/login` - Login with existing credentials

- **Users**

  - GET `/api/users/search?q=query` - Search for users
  - GET `/api/users/me` - Get current user profile

- **Conversations**

  - GET `/api/conversations` - Get all conversations
  - POST `/api/conversations` - Create a new conversation
  - GET `/api/conversations/:id` - Get conversation with messages

- **Messages**
  - POST `/api/messages` - Send text message
  - POST `/api/messages/image` - Send image message

## Socket.io Events

### Client to Server

- `joinConversation` - Join a conversation room
- `leaveConversation` - Leave a conversation room
- `typing` - User started typing
- `stopTyping` - User stopped typing

### Server to Client

- `newMessage` - New message notification
- `user_typing` - User is typing indicator
- `user_stop_typing` - User stopped typing
- `user_online` - User came online
- `user_offline` - User went offline

## Authentication

JWT-based authentication for both REST API and Socket.io.

**REST API**: Include token in Authorization header:

```
Authorization: Bearer <token>
```

**Socket.io**: Include token in auth object:

```javascript
const socket = io(url, {
  auth: { token },
});
```

## File Uploads

Image files are handled with Multer:

- Saved to `/uploads` directory
- Accessed via `/uploads/{filename}` endpoint
- File size limited to 5MB
- Only image MIME types allowed

## Database

PostgreSQL database with the following main models:

- **User**: User accounts and profiles
- **Conversation**: Chat conversations
- **Message**: Individual messages (text or image)

## Development

### Scripts

- `pnpm dev` - Start development server with hot reload
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run linter

### Testing

```bash
pnpm test
```

## License

MIT
