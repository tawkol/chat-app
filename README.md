# Chat App

A real-time chat application built with Next.js 15, Express, and Socket.io.

![Chat App](docs/images/chat-app-screenshot.png)

## Features

- 💬 **Real-time Messaging** - Instant message delivery with Socket.io
- 🔐 **User Authentication** - Secure login and registration
- 📷 **Image Sharing** - Upload and share images in conversations
- 👥 **User Search** - Find and start conversations with other users
- ⌨️ **Typing Indicators** - See when someone is typing
- 🟢 **Online Status** - See when users are online or offline

## Tech Stack

### Frontend

- Next.js 15 (App Router)
- TypeScript
- ShadCN UI
- Socket.io Client

### Backend

- Node.js & Express
- Socket.io
- Prisma ORM
- PostgreSQL
- JWT Authentication
- Multer for file uploads

## Quick Start

1. **Clone the repository**

```bash
git clone https://github.com/tawkol/chat-app.git
cd chat-app
```

2. **Set up the database**

```bash
# Create a PostgreSQL database for the project
```

3. **Set up the server**

```bash
cd server
pnpm install
# Create .env file with DATABASE_URL, JWT_SECRET, etc.
npx prisma migrate dev
pnpm dev
```

4. **Set up the client**

```bash
cd ../client
pnpm install
# Create .env.local with API URLs
pnpm dev
```

5. **Access the app at** http://localhost:3000

## Documentation

- [Project Architecture](docs/architecture.md) - Overview of frontend and backend design
- [API Documentation](docs/api.md) - REST API endpoints
- [Socket.io Events](docs/socketio.md) - Real-time communication

## Project Structure

```
chat-app/
├── client/             # Next.js frontend
├── server/             # Express backend
└── docs/               # Documentation
```

## Screenshots

![Login Screen](docs/images/login-screen.png)
![Chat Interface](docs/images/chat-interface.png)

## Development

### Prerequisites

- Node.js v18+
- pnpm (recommended)
- PostgreSQL

### Environment Variables

**Server (.env)**

```
DATABASE_URL=postgresql://user:password@localhost:5432/chatapp
JWT_SECRET=your_jwt_secret
PORT=5000
CLIENT_URL=http://localhost:3000
```

**Client (.env.local)**

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

## License

MIT
