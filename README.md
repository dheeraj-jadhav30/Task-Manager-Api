# 📋 Task Manager REST API

A production-ready, modular RESTful API for **Task Management and User Authentication** built with **Node.js**, **Express.js (ES Modules)**, and **MongoDB (Mongoose)**.

This project implements secure JSON Web Token (JWT) authentication via HTTP cookies, user-isolated task operations (CRUD), Mongoose schema validation, and error handling.

---

## 📑 Table of Contents

- [Project Architecture](#-project-architecture)
- [Tech Stack & Dependencies](#-tech-stack--dependencies)
- [Folder Structure](#-folder-structure)
- [Environment Variables Setup](#-environment-variables-setup)
- [Database Models & Schemas](#-database-models--schemas)
  - [1. User Model](#1-user-model)
  - [2. Task Model](#2-task-model)
- [Authentication Flow & Middleware](#-authentication-flow--middleware)
- [API Endpoints Reference](#-api-endpoints-reference)
  - [Auth Endpoints (`/api/auth`)](#auth-endpoints-apiauth)
  - [Task Endpoints (`/api/tasks`)](#task-endpoints-apitasks)
- [Detailed Walkthrough of Each File](#-detailed-walkthrough-of-each-file)
- [Key Implementation Details & Logic](#-key-implementation-details--logic)
- [Observations & Recommended Fixes](#-observations--recommended-fixes)
- [How to Run the Project](#-how-to-run-the-project)
- [Testing the API (cURL / Postman / Thunder Client)](#-testing-the-api-curl--postman--thunder-client)

---

## 🏛 Project Architecture

The application is structured using the **MVC / Layered Architecture Pattern**:

```
Client (Browser / Postman / Frontend App)
   │
   ▼
[ server.js ]  ──► Loads .env, connects to MongoDB, starts HTTP listener
   │
   ▼
[ src/app.js ]  ──► Express instance, global middlewares (json, cookie-parser)
   │
   ├────────► /api/auth  ──► [ auth.route.js ] ──► [ auth.controller.js ] ──► [ user.model.js ]
   │
   └────────► /api/tasks ──► [ task.route.js ] ──► [ auth.middleware.js ]
                                                         │ (verify JWT & attach req.user)
                                                         ▼
                                                [ task.controller.js ] ──► [ task.model.js ]
```

---

## 🛠 Tech Stack & Dependencies

### Core Technologies

- **Runtime:** Node.js (with Native ES Modules: `"type": "module"`)
- **Web Framework:** Express.js `v5.2.1`
- **Database:** MongoDB with Mongoose ODM `v9.9.2`

### Installed Packages (`package.json`)

| Package         | Version   | Purpose                                                          |
| :-------------- | :-------- | :--------------------------------------------------------------- |
| `express`       | `^5.2.1`  | Web framework for routing and handling HTTP requests.            |
| `mongoose`      | `^9.9.2`  | Object Data Modeling (ODM) library for MongoDB.                  |
| `jsonwebtoken`  | `^9.0.3`  | Generates and verifies JSON Web Tokens for authentication.       |
| `bcrypt`        | `^6.0.0`  | Hashes user passwords using salt rounds for secure storage.      |
| `cookie-parser` | `^1.4.7`  | Parses cookies from HTTP requests (`req.cookies`).               |
| `dotenv`        | `^17.4.2` | Loads environment variables from `.env` file into `process.env`. |
| `nodemon`       | _npx_     | Dev dependency used in `"dev"` script for auto-reloading.        |

---

## 📂 Folder Structure

```
Task Manager Api/
├── .env                         # Environment variables (Mongo URI, JWT secret, PORT)
├── .gitignore                   # Ignores node_modules and .env from version control
├── package.json                 # Project manifest, scripts, and dependencies
├── package-lock.json            # Exact dependency lockfile
├── server.js                    # Application entry point (Database connection & Server start)
└── src/
    ├── app.js                   # Express app setup and middleware configuration
    ├── config/
    │   ├── config.js            # Centralized environment configuration object
    │   └── db.js                # Mongoose database connection helper
    ├── controllers/
    │   ├── auth.controller.js   # User registration, login, logout, and getMe handlers
    │   └── task.controller.js   # Task CRUD handlers (create, read, update, delete)
    ├── middlewares/
    │   └── auth.middleware.js   # JWT authentication & session verification middleware
    ├── models/
    │   ├── task.model.js        # Mongoose schema and model for tasks
    │   └── user.model.js        # Mongoose schema and model for users
    └── routes/
        ├── auth.route.js        # Authentication route definitions
        └── task.route.js        # Task route definitions (protected by auth middleware)
```

---

## 🔐 Environment Variables Setup

Create a `.env` file in the root directory:

```env
PORT=3000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/TASK-MANAGER-API
JWT_SECRET=your_super_secret_jwt_key_here
```

### Purpose of Each Variable:

- `PORT`: The port number on which the Express server listens (default: `3000`).
- `MONGO_URI`: The MongoDB Atlas or local connection string.
- `JWT_SECRET`: Secret key used to sign and verify JSON Web Tokens.

---

## 🗄 Database Models & Schemas

### 1. User Model (`src/models/user.model.js`)

Represents registered users in the database.

```javascript
{
  username: {
    type: String,
    required: [true, "username is required"],
    trim: true,
    unique: true
  },
  email: {
    type: String,
    required: [true, "email is required"],
    unique: true
  },
  password: {
    type: String,
    required: [true, "password is required"],
    minlength: [6, "password atleast consist of 6 letters"],
    select: false // Excluded from queries by default for safety
  }
}
```

- **Features:**
  - `unique: true` on `username` and `email` ensures no duplicate accounts.
  - `select: false` on `password` prevents accidental password leakage in `find()` or `findById()` queries unless explicitly selected with `.select("+password")`.

---

### 2. Task Model (`src/models/task.model.js`)

Represents tasks created by authenticated users.

```javascript
{
  title: {
    type: String,
    required: [true, "Task title is required"],
    trim: true,
    maxLength: [100, "Title cannot exceed 100 characters"]
  },
  description: {
    type: String,
    trim: true,
    maxLength: [1000, "Description cannot exceed 1000 characters"]
  },
  status: {
    type: String,
    enum: ["pending", "in-progress", "completed"],
    default: "pending"
  },
  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium"
  },
  dueDate: {
    type: Date
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "user is required"],
    index: true // Indexed for fast querying per user
  }
},
{
  timestamps: true // Automatically adds createdAt and updatedAt
}
```

- **Features:**
  - **User Isolation:** `user` references the `User` collection. Every task is tied to an owner.
  - **Status Enums:** Restricts status to `"pending"`, `"in-progress"`, or `"completed"`.
  - **Priority Enums:** Restricts priority to `"low"`, `"medium"`, or `"high"`.
  - **Timestamps:** Mongoose automatically manages `createdAt` and `updatedAt`.

---

## 🛡 Authentication Flow & Middleware

### How Authentication Works:

1. **User Registers or Logs In:**
   - Server creates a signed JWT containing `{ id: user._id }`.
   - Server sends the token back in response body **and** sets it inside an HTTP cookie (`res.cookie('token', token)`).
2. **Protected Requests:**
   - The client includes the `token` cookie with requests.
   - `authMiddleware` intercepts the request:
     1. Reads `req.cookies.token`.
     2. Verifies token with `jwt.verify(token, process.env.JWT_SECRET)`.
     3. Queries `userModel.findById(decoded.id)`.
     4. Attaches the found user document to `req.user`.
     5. Calls `next()` to pass control to the controller.
3. **Task Data Isolation:**
   - Controllers filter all task operations using `req.user._id`, ensuring users can never see, modify, or delete another user's tasks.

---

## 📡 API Endpoints Reference

### Base URL: `http://localhost:3000`

---

### Auth Endpoints (`/api/auth`)

| Method | Endpoint             | Access  | Description                              |
| :----- | :------------------- | :------ | :--------------------------------------- |
| `POST` | `/api/auth/register` | Public  | Register a new user account              |
| `POST` | `/api/auth/login`    | Public  | Authenticate user & receive cookie/token |
| `POST` | `/api/auth/logout`   | Public  | Clears auth cookie session               |
| `GET`  | `/api/auth/me`       | Private | Get authenticated user profile           |

#### 1. Register User

- **URL:** `POST /api/auth/register`
- **Request Body:**
  ```json
  {
    "username": "dheeraj",
    "email": "dheeraj@example.com",
    "password": "password123"
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "message": "User registered successfully",
    "user": {
      "id": "66d1f...",
      "username": "dheeraj",
      "email": "dheeraj@example.com",
      "createdAt": "2026-08-30T15:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6Ik..."
  }
  ```

#### 2. Login User

- **URL:** `POST /api/auth/login`
- **Request Body:**
  ```json
  {
    "email": "dheeraj@example.com",
    "password": "password123"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "message": "login successfull",
    "user": {
      "id": "66d1f...",
      "username": "dheeraj",
      "email": "dheeraj@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6Ik..."
  }
  ```

#### 3. Logout User

- **URL:** `POST /api/auth/logout`
- **Success Response (200 OK):**
  ```json
  {
    "message": "Logout successfully"
  }
  ```

#### 4. Get Current User Profile

- **URL:** `GET /api/auth/me`
- **Header / Cookie:** Requires valid `token` cookie.
- **Success Response (200 OK):**
  ```json
  {
    "message": "User fetched successfully",
    "user": {
      "id": "66d1f...",
      "username": "dheeraj",
      "email": "dheeraj@example.com"
    }
  }
  ```

---

### Task Endpoints (`/api/tasks`)

> **Note:** All `/api/tasks` routes require authentication via `authMiddleware`.

| Method   | Endpoint         | Access  | Description                                     |
| :------- | :--------------- | :------ | :---------------------------------------------- |
| `POST`   | `/api/tasks/`    | Private | Create a new task for the logged-in user        |
| `GET`    | `/api/tasks/`    | Private | Fetch all tasks belonging to the logged-in user |
| `GET`    | `/api/tasks/:id` | Private | Fetch a single task by ID (if owned by user)    |
| `PATCH`  | `/api/tasks/:id` | Private | Update fields of a specific task                |
| `DELETE` | `/api/tasks/:id` | Private | Delete a specific task                          |

#### 1. Create Task

- **URL:** `POST /api/tasks`
- **Request Body:**
  ```json
  {
    "title": "Complete Backend Documentation",
    "description": "Write a complete README with all details and endpoints",
    "priority": "high",
    "status": "in-progress",
    "dueDate": "2026-09-05T00:00:00.000Z"
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "message": "Task created successfully",
    "task": {
      "_id": "66d2a...",
      "title": "Complete Backend Documentation",
      "description": "Write a complete README with all details and endpoints",
      "priority": "high",
      "status": "in-progress",
      "dueDate": "2026-09-05T00:00:00.000Z",
      "user": "66d1f...",
      "createdAt": "2026-08-30T15:35:00.000Z",
      "updatedAt": "2026-08-30T15:35:00.000Z"
    }
  }
  ```

#### 2. Get All Tasks

- **URL:** `GET /api/tasks`
- **Success Response (200 OK):**
  ```json
  {
    "message": "Task fetched successfully",
    "count": 1,
    "tasks": [
      {
        "_id": "66d2a...",
        "title": "Complete Backend Documentation",
        "description": "Write a complete README with all details and endpoints",
        "priority": "high",
        "status": "in-progress",
        "dueDate": "2026-09-05T00:00:00.000Z",
        "user": "66d1f...",
        "createdAt": "2026-08-30T15:35:00.000Z",
        "updatedAt": "2026-08-30T15:35:00.000Z"
      }
    ]
  }
  ```

#### 3. Get Single Task

- **URL:** `GET /api/tasks/:id`
- **Success Response (200 OK):**
  ```json
  {
    "message": "task fetched successfully",
    "task": {
      "_id": "66d2a...",
      "title": "Complete Backend Documentation",
      "description": "Write a complete README with all details and endpoints",
      "priority": "high",
      "status": "in-progress",
      "dueDate": "2026-09-05T00:00:00.000Z",
      "user": "66d1f...",
      "createdAt": "2026-08-30T15:35:00.000Z",
      "updatedAt": "2026-08-30T15:35:00.000Z"
    }
  }
  ```

#### 4. Update Task

- **URL:** `PATCH /api/tasks/:id`
- **Request Body:**
  ```json
  {
    "status": "completed",
    "priority": "medium"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "message": "Task updated successfully",
    "task": {
      "_id": "66d2a...",
      "title": "Complete Backend Documentation",
      "description": "Write a complete README with all details and endpoints",
      "priority": "medium",
      "status": "completed",
      "dueDate": "2026-09-05T00:00:00.000Z",
      "user": "66d1f...",
      "createdAt": "2026-08-30T15:35:00.000Z",
      "updatedAt": "2026-08-30T15:40:00.000Z"
    }
  }
  ```

#### 5. Delete Task

- **URL:** `DELETE /api/tasks/:id`
- **Success Response (200 OK):**
  ```json
  {
    "message": "task deleted successfully",
    "deletedTaskId": "66d2a..."
  }
  ```

---

## 🔍 Detailed Walkthrough of Each File

### 1. `server.js`

- Loads `.env` file into `process.env` using `dotenv.config()`.
- Calls `connectDB()` to initiate connection with MongoDB Atlas.
- Imports configured Express `app` from `src/app.js`.
- Binds and listens to `PORT` (or default `3000`).

### 2. `src/app.js`

- Imports Express, `cookie-parser`, `authRouter`, and `taskRouter`.
- Instantiates Express application.
- Adds `express.json()` middleware to parse incoming JSON payloads.
- Adds `cookieParser()` middleware to read cookies attached to incoming HTTP requests.
- Mounts `/api/auth` on `authRouter`.
- Mounts `/api/tasks` on `taskRouter`.
- Exports `app` for clean separation between server configuration and HTTP app configuration.

### 3. `src/config/config.js`

- Checks if `MONGO_URI` is present in `process.env`.
- Exports a structured configuration object.

### 4. `src/config/db.js`

- Implements `connectDB` async function.
- Connects to MongoDB via `mongoose.connect(config.MONGO_URI)`.
- Logs `"connected to database"` on success or the error object on failure.

### 5. `src/models/user.model.js`

- Defines Mongoose schema for users: `username`, `email`, and `password`.
- Configures `password` with `select: false` so hashes are never exposed in user queries.
- Compiles and exports `userModel`.

### 6. `src/models/task.model.js`

- Defines Mongoose schema for tasks: `title`, `description`, `status`, `priority`, `dueDate`, and `user`.
- Sets up relation `user` referencing `User` model with `index: true` for indexed lookups.
- Enables timestamps (`createdAt`, `updatedAt`).
- Compiles and exports `taskModel`.

### 7. `src/middlewares/auth.middleware.js`

- Intercepts requests to check for `req.cookies.token`.
- Returns `403` if no token exists.
- Verifies token signature using `jwt.verify(token, process.env.JWT_SECRET)`.
- Loads the user from database (`userModel.findById(decoded.id)`).
- Sets `req.user = user` so downstream controllers have access to the authenticated user's details.
- Handles token expiration (`TokenExpiredError` -> `401`) and malformed tokens (`401`).

### 8. `src/routes/auth.route.js`

- Defines authentication endpoints:
  - `POST /register` -> `authController.register`
  - `POST /login` -> `authController.login`
  - `POST /logout` -> `authController.logout`
  - `GET /me` (with `authMiddleware`) -> `authController.getMe`

### 9. `src/controllers/auth.controller.js`

- **`register`:** Validates input, hashes password with `bcrypt.hash(password, 10)`, creates user, generates 7-day JWT, sets cookie, returns sanitized user object.
- **`login`:** Finds user by normalized email, compares hash via `bcrypt.compare`, signs 3-day JWT, sets cookie, returns user data.
- **`logout`:** Clears the cookie using `res.clearCookie('token')`.
- **`getMe`:** Returns `req.user` details (`id`, `username`, `email`).

### 10. `src/routes/task.route.js`

- Applies `authMiddleware` globally across all task routes with `taskRouter.use(authMiddleware)`.
- Defines REST routes: `POST /`, `GET /`, `GET /:id`, `PATCH /:id`, `DELETE /:id`.

### 11. `src/controllers/task.controller.js`

- **`createTask`:** Validates `title`, creates task linked to `req.user._id`.
- **`getAlltasks`:** Queries `taskModel.find({ user: req.user._id }).sort({ createdAt: -1 })`.
- **`getSingleTask`:** Queries `taskModel.findOne({ _id: id, user: req.user._id })`. Handles invalid ObjectId (`CastError`).
- **`updateTask`:** Uses `taskModel.findOneAndUpdate({ _id: id, user: req.user._id }, { $set: req.body }, { runValidators: true, returnDocument: "after" })`.
- **`deleteTask`:** Uses `taskModel.findOneAndDelete({ _id: id, user: req.user._id })`.

---

## 💡 Key Implementation Details & Logic

1. **User Isolation & Data Privacy:**
   - Every task query explicitly checks `{ user: req.user._id }`. Even if a user knows the `_id` of a task belonging to someone else, they cannot read, update, or delete it (the API returns `404 Not Found`).
2. **Modern Mongoose Update Syntax:**
   - In `task.controller.js`, `returnDocument: "after"` is used in `findOneAndUpdate` to return the modified document (the Mongoose v8/v9 standard for `new: true`).
3. **Cookie-Based JWT Storage:**
   - Storing the JWT inside an HTTP cookie (`res.cookie('token', token)`) avoids having to manually attach Bearer headers in cookie-aware clients.
4. **CastError Handling:**
   - In `getSingleTask`, `updateTask`, and `deleteTask`, `err.name === 'CastError'` is caught to gracefully return a `400 Bad Request` (`"Invalid task ID"`) instead of crashing or returning a generic `500`.

---

## ⚠️ Observations & Recommended Fixes

While reviewing `src/controllers/auth.controller.js`, note the following items in `register`:

1. **Duplicate Check Logic in `register`:**
   - In line 33: `if(!isUserAlreadyExists)` is used. If the user does _not_ exist (`null`), trying to read `isUserAlreadyExists.email` causes a runtime TypeError.
   - _Fix:_ Change to `if (isUserAlreadyExists) { ... }`.
2. **Variable Name Consistency in `register`:**
   - Lines 22 & 24 define `lowerCaseEmail` and `usernameTrimed`, but line 43-44 uses `trimmedUsername` and `normalizedEmail`.
   - _Fix:_ Use consistent variable names when creating the user document:
     ```javascript
     const user = await userModel.create({
       username: usernameTrimed,
       email: lowerCaseEmail,
       password: hashedPassword,
     });
     ```
3. **Status 500 Response in `register` catch block:**
   - Line 78 has `return res.status(500)({ messagge: ... })` (missing `.json`).
   - _Fix:_ Change to `return res.status(500).json({ message: "Internal server error" })`.

---

## 🚀 How to Run the Project

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- A running MongoDB instance or [MongoDB Atlas](https://www.mongodb.com/atlas) account

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure `.env`

Create a `.env` file in the root folder with your MongoDB URI and JWT Secret:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### 3. Start the Server

- **Development mode (auto-reloads on file change):**
  ```bash
  npm run dev
  ```
- **Production mode:**
  ```bash
  npm start
  ```

The server will start at `http://localhost:3000`.

---

## 🧪 Testing the API (cURL / Postman / Thunder Client)

### Step 1: Register a new user

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"dheeraj\",\"email\":\"dheeraj@example.com\",\"password\":\"secret123\"}" \
  -c cookies.txt
```

### Step 2: Login to obtain session cookie

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"dheeraj@example.com\",\"password\":\"secret123\"}" \
  -c cookies.txt
```

### Step 3: Create a Task

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d "{\"title\":\"Build Task API\",\"description\":\"Finish writing tests and documentation\",\"priority\":\"high\",\"status\":\"in-progress\"}"
```

### Step 4: Get All Tasks

```bash
curl -X GET http://localhost:3000/api/tasks \
  -b cookies.txt
```

### Step 5: Update a Task

```bash
curl -X PATCH http://localhost:3000/api/tasks/<TASK_ID> \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d "{\"status\":\"completed\"}"
```

### Step 6: Delete a Task

```bash
curl -X DELETE http://localhost:3000/api/tasks/<TASK_ID> \
  -b cookies.txt
```

---

## 📄 License

This project is licensed under the **ISC License**.
