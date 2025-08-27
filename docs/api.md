# API Documentation

This document outlines the API endpoints available in the Chat App backend.

## Base URL

```
http://localhost:5000/api
```

## Authentication

### Register

Creates a new user account.

**Endpoint:** `POST /auth/register`

**Request Body:**

```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepassword123",
  "fullName": "John Doe"
}
```

**Response:**

```json
{
  "user": {
    "id": "cl7f8h3jk0001q9z9h3j5f6q8",
    "username": "johndoe",
    "email": "john@example.com",
    "fullName": "John Doe",
    "avatar": null,
    "createdAt": "2023-09-15T12:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Login

Authenticates a user and returns a JWT token.

**Endpoint:** `POST /auth/login`

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:**

```json
{
  "user": {
    "id": "cl7f8h3jk0001q9z9h3j5f6q8",
    "username": "johndoe",
    "email": "john@example.com",
    "fullName": "John Doe",
    "avatar": null,
    "createdAt": "2023-09-15T12:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## Users

### Get Current User

Retrieves the currently authenticated user's profile.

**Endpoint:** `GET /users/me`

**Headers:**

```
Authorization: Bearer <token>
```

**Response:**

```json
{
  "id": "cl7f8h3jk0001q9z9h3j5f6q8",
  "username": "johndoe",
  "email": "john@example.com",
  "fullName": "John Doe",
  "avatar": null,
  "createdAt": "2023-09-15T12:00:00.000Z"
}
```

### Search Users

Searches for users by username or full name.

**Endpoint:** `GET /users/search?q=<query>`

**Headers:**

```
Authorization: Bearer <token>
```

**Response:**

```json
[
  {
    "id": "cl7f8h3jk0002q9z9h3j5f6q9",
    "username": "janedoe",
    "fullName": "Jane Doe",
    "avatar": "https://example.com/avatar.jpg"
  },
  {
    "id": "cl7f8h3jk0003q9z9h3j5f6q0",
    "username": "johndoe2",
    "fullName": "John Doe II",
    "avatar": null
  }
]
```

## Conversations

### Get All Conversations

Retrieves all conversations for the current user.

**Endpoint:** `GET /conversations`

**Headers:**

```
Authorization: Bearer <token>
```

**Response:**

```json
[
  {
    "id": "cl7f8h3jk0004q9z9h3j5f6q1",
    "name": null,
    "participants": [
      {
        "id": "cl7f8h3jk0001q9z9h3j5f6q8",
        "username": "johndoe",
        "fullName": "John Doe",
        "avatar": null
      },
      {
        "id": "cl7f8h3jk0002q9z9h3j5f6q9",
        "username": "janedoe",
        "fullName": "Jane Doe",
        "avatar": "https://example.com/avatar.jpg"
      }
    ],
    "lastMessage": {
      "id": "cl7f8h3jk0006q9z9h3j5f6q3",
      "content": "Hello there!",
      "createdAt": "2023-09-15T12:30:00.000Z",
      "senderId": "cl7f8h3jk0002q9z9h3j5f6q9"
    },
    "updatedAt": "2023-09-15T12:30:00.000Z"
  }
]
```

### Get Conversation by ID

Retrieves a specific conversation and its messages.

**Endpoint:** `GET /conversations/:id`

**Headers:**

```
Authorization: Bearer <token>
```

**Response:**

```json
{
  "id": "cl7f8h3jk0004q9z9h3j5f6q1",
  "name": null,
  "participants": [
    {
      "id": "cl7f8h3jk0001q9z9h3j5f6q8",
      "username": "johndoe",
      "fullName": "John Doe",
      "avatar": null
    },
    {
      "id": "cl7f8h3jk0002q9z9h3j5f6q9",
      "username": "janedoe",
      "fullName": "Jane Doe",
      "avatar": "https://example.com/avatar.jpg"
    }
  ],
  "messages": [
    {
      "id": "cl7f8h3jk0005q9z9h3j5f6q2",
      "content": "Hi Jane!",
      "type": "text",
      "createdAt": "2023-09-15T12:25:00.000Z",
      "sender": {
        "id": "cl7f8h3jk0001q9z9h3j5f6q8",
        "username": "johndoe",
        "fullName": "John Doe",
        "avatar": null
      }
    },
    {
      "id": "cl7f8h3jk0006q9z9h3j5f6q3",
      "content": "Hello there!",
      "type": "text",
      "createdAt": "2023-09-15T12:30:00.000Z",
      "sender": {
        "id": "cl7f8h3jk0002q9z9h3j5f6q9",
        "username": "janedoe",
        "fullName": "Jane Doe",
        "avatar": "https://example.com/avatar.jpg"
      }
    }
  ],
  "updatedAt": "2023-09-15T12:30:00.000Z"
}
```

### Create Conversation

Creates a new conversation with another user.

**Endpoint:** `POST /conversations`

**Headers:**

```
Authorization: Bearer <token>
```

**Request Body:**

```json
{
  "participantId": "cl7f8h3jk0002q9z9h3j5f6q9"
}
```

**Response:**

```json
{
  "id": "cl7f8h3jk0007q9z9h3j5f6q4",
  "name": null,
  "participants": [
    {
      "id": "cl7f8h3jk0001q9z9h3j5f6q8",
      "username": "johndoe",
      "fullName": "John Doe",
      "avatar": null
    },
    {
      "id": "cl7f8h3jk0002q9z9h3j5f6q9",
      "username": "janedoe",
      "fullName": "Jane Doe",
      "avatar": "https://example.com/avatar.jpg"
    }
  ],
  "createdAt": "2023-09-15T13:00:00.000Z",
  "updatedAt": "2023-09-15T13:00:00.000Z"
}
```

## Messages

### Send Text Message

Sends a text message in a conversation.

**Endpoint:** `POST /messages`

**Headers:**

```
Authorization: Bearer <token>
```

**Request Body:**

```json
{
  "conversationId": "cl7f8h3jk0004q9z9h3j5f6q1",
  "content": "How are you doing today?",
  "type": "text"
}
```

**Response:**

```json
{
  "id": "cl7f8h3jk0008q9z9h3j5f6q5",
  "content": "How are you doing today?",
  "type": "text",
  "conversationId": "cl7f8h3jk0004q9z9h3j5f6q1",
  "senderId": "cl7f8h3jk0001q9z9h3j5f6q8",
  "createdAt": "2023-09-15T13:15:00.000Z"
}
```

### Send Image Message

Sends an image message in a conversation.

**Endpoint:** `POST /messages/image`

**Headers:**

```
Authorization: Bearer <token>
```

**Form Data:**

```
conversationId: cl7f8h3jk0004q9z9h3j5f6q1
image: [File Upload]
```

**Response:**

```json
{
  "id": "cl7f8h3jk0009q9z9h3j5f6q6",
  "content": "/uploads/image-1631716500000.jpg",
  "type": "image",
  "conversationId": "cl7f8h3jk0004q9z9h3j5f6q1",
  "senderId": "cl7f8h3jk0001q9z9h3j5f6q8",
  "createdAt": "2023-09-15T13:15:00.000Z"
}
```

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request

```json
{
  "error": "Invalid request parameters"
}
```

### 401 Unauthorized

```json
{
  "error": "Authentication required"
}
```

### 403 Forbidden

```json
{
  "error": "You don't have permission to access this resource"
}
```

### 404 Not Found

```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error

```json
{
  "error": "An unexpected error occurred"
}
```
