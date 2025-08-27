# Chat App Client

Frontend for the Chat App - built with Next.js 15 and Socket.io client.

## Features

- Modern UI with ShadCN UI components
- Real-time messaging with Socket.io
- Image upload functionality
- User authentication
- Responsive design
- Typing indicators and online status

## Quick Start

1. **Install dependencies**

```bash
pnpm install
```

2. **Set up environment variables**
   Create a `.env.local` file:

```
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

3. **Start the development server**

```bash
pnpm dev
```

4. **Build for production**

```bash
pnpm build
pnpm start
```

## Project Structure

```
client/
├── app/               # App router pages
│   ├── (auth)/       # Authentication pages
│   ├── conversations/ # Chat conversation pages
│   └── layout.tsx    # Root layout
├── components/        # React components
│   ├── auth/         # Authentication components
│   ├── chat/         # Chat interface components
│   ├── ui/           # ShadCN UI components
│   └── providers.tsx # Context providers
├── context/          # React contexts
│   ├── AuthContext.tsx
│   └── SocketContext.tsx
├── hooks/            # Custom React hooks
│   ├── useAuth.ts
│   └── useSocket.ts
├── lib/              # Utility functions
└── public/           # Static assets
```

## Key Components

### Authentication

- Login and registration pages
- Protected routes with middleware
- JWT token handling

### Chat Interface

- Conversation list
- Message threads
- Message input with image upload
- Real-time typing indicators
- Online/offline status

### Socket.io Integration

- Real-time message delivery
- Typing indicators
- Online status updates

## API Integration

The frontend communicates with the backend through:

- RESTful API calls for non-real-time operations
- Socket.io for real-time events

## Styling

- TailwindCSS for utility-first styling
- ShadCN UI for accessible, customizable components
- Responsive design for mobile and desktop

## Development

### Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint
- `pnpm test` - Run tests (if configured)

## License

MIT
