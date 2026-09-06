# TaskFlow Frontend

A modern, responsive, and intuitive web client for the **Task Manager API**.

## Features

- **Authentication**: Seamless Registration and Login with real-time validation and automatic JWT persistence.
- **Task Management**: Full CRUD support (Create, Read, Update, Delete) with HTML5 `<dialog>` modals.
- **Interactive Views**:
  - **Grid View**: Compact card layout with priority badges and direct status change dropdowns.
  - **Kanban View**: 3-column workflow board (Pending, In Progress, Completed).
- **Productivity Metrics**: Real-time counter cards showing Total, In Progress, Pending, Completed tasks and completion rate.
- **Filters & Search**: Fast client-side search by title or description, filter by status and priority, and sorting by date, due date, or priority.
- **Design System**: Built with modern CSS variables, glassmorphic backdrop filters, custom scrollbars, and refined dark theme.

## Quick Start

### 1. Ensure the Backend is Running
In the root directory:
```bash
npm run dev
# Backend server runs on http://localhost:3000
```

### 2. Start the Frontend
In the `frontend/` directory:
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

All API requests to `/api/*` are automatically forwarded to `http://localhost:3000` via Vite's proxy configuration, eliminating any CORS issues in development.

## Production Build

```bash
npm run build
```
This compiles the optimized production bundle to `frontend/dist/`.
