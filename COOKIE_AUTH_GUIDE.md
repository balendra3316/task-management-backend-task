# Cookie-Based Authentication Implementation

## 🍪 Overview

The API now uses **HTTP-only cookies** for both access and refresh tokens. This is more secure than storing tokens in localStorage and simplifies frontend implementation.

## 🔐 How It Works

### Backend (Automatic)

1. **Login** - Server sets two cookies:

   - `accessToken` (15 minutes, HTTP-only)
   - `refreshToken` (7 days, HTTP-only)

2. **Protected Routes** - Middleware automatically reads `accessToken` from cookies

3. **Logout** - Server clears both cookies

### Frontend (Simple!)

The frontend **doesn't need to manually handle tokens**. Cookies are sent automatically with every request.

## 📡 API Usage

### 1. Login

```javascript
// Frontend code
fetch("http://localhost:5000/api/v1/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  credentials: "include", // ← Important! Sends cookies
  body: JSON.stringify({
    email: "user@example.com",
    password: "password123",
  }),
})
  .then((res) => res.json())
  .then((data) => {
    console.log(data.message); // "Login successful"
    // Tokens are automatically stored in cookies!
  });
```

**Response:**

```json
{
  "statusCode": 200,
  "data": {
    "message": "Tokens set in cookies"
  },
  "message": "Login successful",
  "success": true
}
```

### 2. Access Protected Routes

```javascript
// Frontend code - No need to add Authorization header!
fetch("http://localhost:5000/api/v1/tasks", {
  credentials: "include", // ← Cookies sent automatically
})
  .then((res) => res.json())
  .then((data) => console.log(data));
```

### 3. Logout

```javascript
// Frontend code
fetch("http://localhost:5000/api/v1/auth/logout", {
  method: "POST",
  credentials: "include",
})
  .then((res) => res.json())
  .then((data) => {
    console.log(data.message); // "Logged out successfully"
    // Cookies are automatically cleared!
  });
```

## 🔄 Token Refresh

When the access token expires (15 minutes), call the refresh endpoint:

```javascript
fetch("http://localhost:5000/api/v1/auth/refresh", {
  method: "POST",
  credentials: "include",
})
  .then((res) => res.json())
  .then((data) => {
    console.log(data.message); // "Tokens refreshed in cookies"
    // New access token is automatically set in cookies!
  });
```

## 🎯 Frontend Integration

### Vanilla JavaScript

```javascript
// Login
async function login(email, password) {
  const response = await fetch("http://localhost:5000/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });
  return await response.json();
}

// Get tasks
async function getTasks() {
  const response = await fetch("http://localhost:5000/api/v1/tasks", {
    credentials: "include",
  });
  return await response.json();
}

// Logout
async function logout() {
  const response = await fetch("http://localhost:5000/api/v1/auth/logout", {
    method: "POST",
    credentials: "include",
  });
  return await response.json();
}
```

### React with Axios

```javascript
import axios from "axios";

// Configure axios to send cookies
axios.defaults.withCredentials = true;
axios.defaults.baseURL = "http://localhost:5000/api/v1";

// Login
const login = async (email, password) => {
  const response = await axios.post("/auth/login", { email, password });
  return response.data;
};

// Get tasks
const getTasks = async () => {
  const response = await axios.get("/tasks");
  return response.data;
};

// Logout
const logout = async () => {
  const response = await axios.post("/auth/logout");
  return response.data;
};
```

### React with Fetch

```javascript
const API_URL = "http://localhost:5000/api/v1";

// Helper function
const fetchWithCredentials = (url, options = {}) => {
  return fetch(`${API_URL}${url}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
};

// Login
const login = async (email, password) => {
  const response = await fetchWithCredentials("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  return await response.json();
};

// Get tasks
const getTasks = async () => {
  const response = await fetchWithCredentials("/tasks");
  return await response.json();
};
```

## 🔒 Security Features

✅ **HTTP-only cookies** - Cannot be accessed by JavaScript (XSS protection)  
✅ **Secure flag** - Only sent over HTTPS in production  
✅ **SameSite=strict** - CSRF protection  
✅ **Short-lived access token** - 15 minutes  
✅ **Long-lived refresh token** - 7 days  
✅ **Automatic expiration** - Cookies expire automatically

## ⚠️ Important Notes

### CORS Configuration

Make sure your frontend origin is allowed in the backend:

```typescript
// backend/src/app.ts
app.use(
  cors({
    origin: "http://localhost:3000", // Your frontend URL
    credentials: true, // ← Required for cookies!
  })
);
```

### Frontend Requirements

Always include `credentials: 'include'` in fetch requests:

```javascript
fetch(url, {
  credentials: "include", // ← Don't forget this!
});
```

Or for Axios:

```javascript
axios.defaults.withCredentials = true;
```

## 🆚 Comparison: Cookie vs localStorage

| Feature               | Cookie (Current)                      | localStorage                 |
| --------------------- | ------------------------------------- | ---------------------------- |
| **Security**          | ✅ HTTP-only, can't be accessed by JS | ❌ Accessible by any JS code |
| **XSS Protection**    | ✅ Protected                          | ❌ Vulnerable                |
| **CSRF Protection**   | ✅ SameSite=strict                    | ✅ Not sent automatically    |
| **Automatic Sending** | ✅ Yes                                | ❌ Manual header required    |
| **Expiration**        | ✅ Automatic                          | ❌ Manual cleanup            |
| **Frontend Code**     | ✅ Simpler                            | ❌ More complex              |

## 🧪 Testing with cURL

### Login

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' \
  -c cookies.txt
```

### Access Protected Route

```bash
curl -X GET http://localhost:5000/api/v1/tasks \
  -b cookies.txt
```

### Logout

```bash
curl -X POST http://localhost:5000/api/v1/auth/logout \
  -b cookies.txt
```

## 🔄 Backward Compatibility

The middleware still supports the **Authorization header** as a fallback:

```javascript
// This still works!
fetch("http://localhost:5000/api/v1/tasks", {
  headers: {
    Authorization: "Bearer YOUR_TOKEN_HERE",
  },
});
```

This allows gradual migration from header-based to cookie-based auth.

## 📝 Summary

**What changed:**

- ✅ Access token now sent in cookie (not response body)
- ✅ Middleware checks cookies first, then Authorization header
- ✅ Both tokens cleared on logout

**What you need to do:**

- ✅ Always use `credentials: 'include'` in frontend requests
- ✅ Configure CORS with `credentials: true`
- ✅ No need to manually store/send tokens!

**Benefits:**

- 🔒 More secure (HTTP-only cookies)
- 🎯 Simpler frontend code
- ✨ Automatic token management
- 🛡️ Better XSS protection
