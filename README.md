frontend repo- https://github.com/balendra3316/task-management-frontend


# Task Management Backend API

A complete RESTful API built with **Express**, **TypeScript**, **Prisma**, and **PostgreSQL** for task management with JWT authentication.

## ✨ Features

- ✅ **User Authentication** (Register, Login, Logout, Refresh Token)
- ✅ **JWT-based Security** with Access & Refresh Tokens
- ✅ **Protected Routes** using authentication middleware
- ✅ **Task CRUD Operations** (Create, Read, Update, Delete, Toggle)
- ✅ **Pagination** - Load tasks in batches
- ✅ **Filtering** - Filter tasks by status
- ✅ **Searching** - Search tasks by title
- ✅ **Input Validation** using Zod
- ✅ **Error Handling** with proper HTTP status codes
- ✅ **Database** with Prisma ORM
- ✅ **Comprehensive Logging** with Winston
- ✅ **Password Hashing** with bcrypt
- ✅ **TypeScript** throughout

## 🚀 Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

The `.env` file is already configured with PostgreSQL credentials.

### 3. Database Migration

```bash
npx prisma db push
npx prisma generate
```

### 4. Start the Server

```bash
npm run dev
```

Server runs on: **http://localhost:5000**

## 📡 API Endpoints

### 🔓 Public Routes (No Authentication)

#### Health Check

```http
GET /health
```

**Response:**

```json
{
  "status": "OK",
  "message": "Server is running"
}
```

---

#### Register User

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response (201):**

```json
{
  "statusCode": 201,
  "data": {
    "id": "uuid",
    "email": "user@example.com"
  },
  "message": "User registered successfully",
  "success": true
}
```

---

#### Login

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**

```json
{
  "statusCode": 200,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Login successful",
  "success": true
}
```

_Note: Refresh token is set as HTTP-only cookie_

---

#### Refresh Token

```http
POST /api/v1/auth/refresh
Cookie: refreshToken=<refresh_token>
```

**Response (200):**

```json
{
  "statusCode": 200,
  "data": {
    "accessToken": "new_access_token_here"
  },
  "message": "Token refreshed",
  "success": true
}
```

---

#### Logout

```http
POST /api/v1/auth/logout
```

**Response (200):**

```json
{
  "statusCode": 200,
  "data": null,
  "message": "Logged out successfully",
  "success": true
}
```

---

### 🔒 Protected Routes (Authentication Required)

**All task routes require an `Authorization` header:**

```
Authorization: Bearer <access_token>
```

---

#### Create Task

```http
POST /api/v1/tasks
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Complete project documentation",
  "description": "Write comprehensive API docs",
  "status": "PENDING"
}
```

**Status Options:** `PENDING`, `IN_PROGRESS`, `COMPLETED`

**Response (201):**

```json
{
  "statusCode": 201,
  "data": {
    "id": "uuid",
    "title": "Complete project documentation",
    "description": "Write comprehensive API docs",
    "status": "PENDING",
    "userId": "user_uuid",
    "createdAt": "2026-01-20T10:00:00.000Z",
    "updatedAt": "2026-01-20T10:00:00.000Z"
  },
  "message": "Task created successfully",
  "success": true
}
```

---

#### Get All Tasks (with Pagination, Filtering, Searching)

```http
GET /api/v1/tasks?page=1&limit=10&status=PENDING&search=project
Authorization: Bearer <access_token>
```

**Query Parameters:**

- `page` (optional, default: 1) - Page number
- `limit` (optional, default: 10) - Items per page
- `status` (optional) - Filter by status: `PENDING`, `IN_PROGRESS`, `COMPLETED`
- `search` (optional) - Search by title (case-insensitive)

**Response (200):**

```json
{
  "statusCode": 200,
  "data": {
    "tasks": [
      {
        "id": "uuid",
        "title": "Complete project documentation",
        "description": "Write comprehensive API docs",
        "status": "PENDING",
        "userId": "user_uuid",
        "createdAt": "2026-01-20T10:00:00.000Z",
        "updatedAt": "2026-01-20T10:00:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalTasks": 47,
      "limit": 10,
      "hasNextPage": true,
      "hasPreviousPage": false
    }
  },
  "message": "Tasks retrieved successfully",
  "success": true
}
```

---

#### Get Task by ID

```http
GET /api/v1/tasks/:id
Authorization: Bearer <access_token>
```

**Response (200):**

```json
{
  "statusCode": 200,
  "data": {
    "id": "uuid",
    "title": "Complete project documentation",
    "description": "Write comprehensive API docs",
    "status": "PENDING",
    "userId": "user_uuid",
    "createdAt": "2026-01-20T10:00:00.000Z",
    "updatedAt": "2026-01-20T10:00:00.000Z"
  },
  "message": "Task retrieved successfully",
  "success": true
}
```

---

#### Update Task

```http
PATCH /api/v1/tasks/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Updated title",
  "status": "COMPLETED"
}
```

**Response (200):**

```json
{
  "statusCode": 200,
  "data": {
    "id": "uuid",
    "title": "Updated title",
    "description": "Write comprehensive API docs",
    "status": "COMPLETED",
    "userId": "user_uuid",
    "createdAt": "2026-01-20T10:00:00.000Z",
    "updatedAt": "2026-01-20T10:30:00.000Z"
  },
  "message": "Task updated successfully",
  "success": true
}
```

---

#### Delete Task

```http
DELETE /api/v1/tasks/:id
Authorization: Bearer <access_token>
```

**Response (200):**

```json
{
  "statusCode": 200,
  "data": null,
  "message": "Task deleted successfully",
  "success": true
}
```

---

#### Toggle Task Status

```http
PATCH /api/v1/tasks/:id/toggle
Authorization: Bearer <access_token>
```

**Status Cycle:** `PENDING` → `IN_PROGRESS` → `COMPLETED` → `PENDING`

**Response (200):**

```json
{
  "statusCode": 200,
  "data": {
    "id": "uuid",
    "title": "Complete project documentation",
    "description": "Write comprehensive API docs",
    "status": "IN_PROGRESS",
    "userId": "user_uuid",
    "createdAt": "2026-01-20T10:00:00.000Z",
    "updatedAt": "2026-01-20T10:45:00.000Z"
  },
  "message": "Task status updated to IN_PROGRESS",
  "success": true
}
```

---

## 🧪 Testing

### Using cURL

#### 1. Register

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'
```

#### 2. Login

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' \
  -c cookies.txt
```

Copy the `accessToken` from the response.

#### 3. Create Task

```bash
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{"title":"My First Task","description":"Test task"}'
```

#### 4. Get All Tasks (with pagination and filtering)

```bash
curl -X GET "http://localhost:5000/api/v1/tasks?page=1&limit=10&status=PENDING" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### 5. Search Tasks

```bash
curl -X GET "http://localhost:5000/api/v1/tasks?search=First" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### 6. Toggle Task Status

```bash
curl -X PATCH http://localhost:5000/api/v1/tasks/TASK_ID/toggle \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Using Postman/Thunder Client

1. **Register/Login** to get an access token
2. **Copy the access token** from the response
3. **For protected routes:**
   - Go to **Headers** tab
   - Add: `Authorization: Bearer <paste_your_token_here>`
4. **Make requests** to protected endpoints

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── constants.ts          # HTTP status codes, cookie options
│   │   └── database.ts           # Prisma client & connection
│   ├── controllers/
│   │   ├── auth.controller.ts    # Authentication logic
│   │   └── task.controller.ts    # Task CRUD + pagination/filtering
│   ├── middleware/
│   │   ├── auth.middleware.ts    # JWT verification & user attachment
│   │   ├── error.middleware.ts   # Error handling + asyncHandler
│   │   └── validate.middleware.ts # Zod validation
│   ├── routes/
│   │   ├── auth.routes.ts        # Auth endpoints
│   │   └── task.routes.ts        # Task endpoints (protected)
│   ├── services/
│   │   └── auth.service.ts       # Auth business logic
│   ├── utils/
│   │   ├── ApiError.ts           # Custom error class
│   │   ├── ApiResponse.ts        # Standardized response
│   │   └── logger.ts             # Winston logger
│   ├── validators/
│   │   ├── auth.validator.ts     # Auth validation schemas
│   │   └── task.validator.ts     # Task validation schemas
│   ├── app.ts                    # Express app setup
│   └── server.ts                 # Server entry point
├── prisma/
│   └── schema.prisma             # Database schema
├── .env                          # Environment variables
├── package.json
└── README.md
```

---

## 🔒 Security Features

- ✅ **Password Hashing** with bcrypt (10 rounds)
- ✅ **JWT Tokens** for authentication
- ✅ **HTTP-only Cookies** for refresh tokens
- ✅ **CORS** enabled with credentials
- ✅ **Input Validation** with Zod schemas
- ✅ **User-specific Data Access** (users can only access their own tasks)
- ✅ **Proper Error Handling** with standard HTTP status codes

---

## ⏱️ Token Expiration

- **Access Token:** 15 minutes
- **Refresh Token:** 7 days (stored in HTTP-only cookie)

---

## ❌ Error Handling

All errors return a consistent format:

```json
{
  "success": false,
  "message": "Error message here",
  "stack": "Stack trace (only in development)"
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid/missing token)
- `404` - Not Found
- `500` - Internal Server Error

---

## 📝 Logging

All operations are logged using Winston:

- User registration/login attempts
- Authentication successes/failures
- Task operations (create, read, update, delete, toggle)
- Database connection status
- Server startup/shutdown

Logs are written to:

- **Console** (all levels)
- **logs/error.log** (errors only)

---

## 🎯 Technical Requirements Met

✅ **Node.js + TypeScript** throughout  
✅ **SQL Database** (PostgreSQL) with Prisma ORM  
✅ **JWT Authentication** (Access + Refresh tokens)  
✅ **Password Hashing** with bcrypt  
✅ **Task CRUD** with user ownership  
✅ **Pagination** (page, limit)  
✅ **Filtering** (by status)  
✅ **Searching** (by title)  
✅ **Validation** with Zod  
✅ **Error Handling** with proper status codes  
✅ **Protected Routes** with auth middleware  
✅ **Logging** with Winston

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Setup database
npx prisma db push
npx prisma generate

# Start server
npm run dev

# Server running at http://localhost:5000
```

---

## 📚 API Summary

| Method | Endpoint                   | Auth | Description                                     |
| ------ | -------------------------- | ---- | ----------------------------------------------- |
| GET    | `/health`                  | No   | Health check                                    |
| POST   | `/api/v1/auth/register`    | No   | Register user                                   |
| POST   | `/api/v1/auth/login`       | No   | Login user                                      |
| POST   | `/api/v1/auth/refresh`     | No   | Refresh access token                            |
| POST   | `/api/v1/auth/logout`      | No   | Logout user                                     |
| POST   | `/api/v1/tasks`            | Yes  | Create task                                     |
| GET    | `/api/v1/tasks`            | Yes  | Get all tasks (paginated, filtered, searchable) |
| GET    | `/api/v1/tasks/:id`        | Yes  | Get task by ID                                  |
| PATCH  | `/api/v1/tasks/:id`        | Yes  | Update task                                     |
| DELETE | `/api/v1/tasks/:id`        | Yes  | Delete task                                     |
| PATCH  | `/api/v1/tasks/:id/toggle` | Yes  | Toggle task status                              |

---

**Built with ❤️ using Node, Express, TypeScript, Prisma, and PostgreSQL**

