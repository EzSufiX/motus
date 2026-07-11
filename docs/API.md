# API Documentation

## Overview

This document describes the API design for the Motus fitness platform. The API will serve the mobile app and web dashboards.

## API Technology Stack

**Recommended**: Next.js API Routes
- Built-in to Next.js dashboards
- Serverless functions
- TypeScript support
- Easy deployment with Vercel

**Alternative**: Express.js with TypeScript
- More control over server
- Can be deployed separately
- Larger ecosystem

## API Architecture

### RESTful Design

The API follows RESTful principles:
- Resource-based URLs
- HTTP methods for actions (GET, POST, PUT, DELETE)
- Standard HTTP status codes
- JSON request/response format

### Base URL

```
Development: http://localhost:3000/api
Production: https://api.motus.com
```

## Authentication

### JWT (JSON Web Tokens)

**Flow**:
1. User logs in with email/password
2. Server validates credentials
3. Server returns JWT access token
4. Client includes token in Authorization header
5. Server validates token on each request

**Header Format**:
```
Authorization: Bearer <token>
```

### Token Refresh

- Access tokens expire after 1 hour
- Refresh tokens expire after 7 days
- Refresh endpoint to obtain new access token

## Endpoints

### Authentication

#### POST /api/auth/register
Register a new user.

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "role": "athlete"
}
```

**Response** (201):
```json
{
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "athlete",
    "status": "active"
  },
  "token": "jwt_token"
}
```

#### POST /api/auth/login
Authenticate a user.

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response** (200):
```json
{
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "athlete"
  },
  "token": "jwt_token"
}
```

#### POST /api/auth/refresh
Refresh access token.

**Request Body**:
```json
{
  "refreshToken": "refresh_token"
}
```

**Response** (200):
```json
{
  "token": "new_jwt_token"
}
```

### Users

#### GET /api/users
Get all users (admin only).

**Query Parameters**:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)
- `role`: Filter by role (optional)

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "athlete",
      "status": "active",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 100,
  "page": 1,
  "pageSize": 20,
  "hasMore": true
}
```

#### GET /api/users/:id
Get a specific user.

**Response** (200):
```json
{
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "athlete",
    "status": "active",
    "avatar": "https://example.com/avatar.jpg",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

#### PUT /api/users/:id
Update a user.

**Request Body**:
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "avatar": "https://example.com/new-avatar.jpg"
}
```

**Response** (200):
```json
{
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "Jane",
    "lastName": "Smith",
    "role": "athlete",
    "status": "active",
    "avatar": "https://example.com/new-avatar.jpg",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

### Workouts

#### GET /api/workouts
Get workouts for a user.

**Query Parameters**:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)
- `status`: Filter by status (optional)
- `startDate`: Filter by start date (optional)
- `endDate`: Filter by end date (optional)

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Full Body Workout",
      "description": "Complete full body routine",
      "duration": 60,
      "status": "completed",
      "scheduledDate": "2024-01-01T10:00:00Z",
      "completedDate": "2024-01-01T11:00:00Z",
      "coachId": "coach_uuid",
      "athleteId": "athlete_uuid",
      "exercises": []
    }
  ],
  "total": 50,
  "page": 1,
  "pageSize": 20,
  "hasMore": true
}
```

#### POST /api/workouts
Create a new workout (coach only).

**Request Body**:
```json
{
  "name": "Full Body Workout",
  "description": "Complete full body routine",
  "duration": 60,
  "scheduledDate": "2024-01-01T10:00:00Z",
  "athleteId": "athlete_uuid",
  "exercises": [
    {
      "name": "Squats",
      "sets": 3,
      "reps": 10,
      "weight": 100,
      "restTime": 60
    }
  ]
}
```

**Response** (201):
```json
{
  "data": {
    "id": "uuid",
    "name": "Full Body Workout",
    "description": "Complete full body routine",
    "duration": 60,
    "status": "pending",
    "scheduledDate": "2024-01-01T10:00:00Z",
    "coachId": "coach_uuid",
    "athleteId": "athlete_uuid",
    "exercises": [],
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### PUT /api/workouts/:id
Update a workout (coach only).

**Request Body**:
```json
{
  "name": "Updated Workout Name",
  "status": "completed",
  "completedDate": "2024-01-01T11:00:00Z"
}
```

**Response** (200):
```json
{
  "data": {
    "id": "uuid",
    "name": "Updated Workout Name",
    "status": "completed",
    "completedDate": "2024-01-01T11:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

#### DELETE /api/workouts/:id
Delete a workout (coach only).

**Response** (204)

### Exercise Templates

#### GET /api/exercise-templates
Get exercise templates.

**Query Parameters**:
- `type`: Filter by type (optional)
- `muscleGroup`: Filter by muscle group (optional)

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Bench Press",
      "type": "strength",
      "description": "Classic chest exercise",
      "muscleGroups": ["chest", "triceps"],
      "equipment": ["barbell", "bench"],
      "defaultSets": 3,
      "defaultReps": 10,
      "defaultRestTime": 90
    }
  ]
}
```

#### POST /api/exercise-templates
Create an exercise template (admin/coach only).

**Request Body**:
```json
{
  "name": "New Exercise",
  "type": "strength",
  "description": "Exercise description",
  "muscleGroups": ["chest"],
  "equipment": ["dumbbell"],
  "defaultSets": 3,
  "defaultReps": 12,
  "defaultRestTime": 60
}
```

**Response** (201):
```json
{
  "data": {
    "id": "uuid",
    "name": "New Exercise",
    "type": "strength",
    "description": "Exercise description",
    "muscleGroups": ["chest"],
    "equipment": ["dumbbell"],
    "defaultSets": 3,
    "defaultReps": 12,
    "defaultRestTime": 60,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

## Error Responses

All error responses follow this format:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

### Common Error Codes

- `INVALID_REQUEST` (400): Invalid request data
- `UNAUTHORIZED` (401): Missing or invalid authentication
- `FORBIDDEN` (403): Insufficient permissions
- `NOT_FOUND` (404): Resource not found
- `CONFLICT` (409): Resource conflict (e.g., duplicate email)
- `INTERNAL_ERROR` (500): Server error

## Rate Limiting

- 100 requests per minute per user
- 1000 requests per minute per IP
- Rate limit headers included in responses

## Pagination

All list endpoints support pagination:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

## Versioning

API version is included in the URL:
- `/api/v1/...`

## CORS

CORS is configured to allow requests from:
- Mobile app domains
- Dashboard domains
- Development origins

## Webhooks

Future webhook support for:
- Workout completion
- User registration
- Subscription events
