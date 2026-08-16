# Internal Task & Management Dashboard

A full-stack internal management and task-tracking application built with a modern tech stack. Features a beautiful, responsive UI with a robust API, Kanban board, dark mode, and comprehensive activity tracking.

## 🚀 Tech Stack

### Frontend
- **Framework:** React 18 + Vite
- **Styling:** Tailwind CSS 4 (Vanilla CSS approach)
- **Routing:** React Router v6
- **Icons:** Lucide React
- **HTTP Client:** Axios
- **State Management:** React Context API + Custom Hooks

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL 16
- **ORM:** Sequelize
- **Authentication:** JWT (JSON Web Tokens)
- **Validation:** Joi
- **API Documentation:** Swagger UI (OpenAPI 3.0)

---

## 🛠️ Setup Instructions

### 1. Database Setup
You must have PostgreSQL installed on your machine.
1. Download and install PostgreSQL from https://www.postgresql.org/download/
2. Ensure you have a superuser (default `postgres`) and know the password.
3. **Important:** Open `backend/.env` and update `DB_PASSWORD` to your PostgreSQL password.
4. *You don't need to manually create the database; the seed script will do it automatically.*

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Run the seed script (This creates the database, tables, and populates dummy data)
npm run seed

# Start the development server
npm run dev
```
The backend will run on `http://localhost:5000`.
You can view the API documentation at `http://localhost:5000/api/docs`.

### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend

# Install dependencies
npm install

# Start the Vite development server
npm run dev
```
The frontend will run on `http://localhost:5173`.

---

## 🔐 Demo Accounts

The seed script creates several users. All users share the same password: `password123`.

**Admin Account:**
- **Email:** admin@taskdash.com
- **Password:** password123

Other seeded emails you can try: `sarah@taskdash.com` (manager), `james@taskdash.com` (member).

---

## 🌟 Key Features

### Standard Requirements Met:
- ✅ **Dashboard:** Overview with stats and recent tasks.
- ✅ **Task Management:** Create, edit, delete tasks with priority, status, due dates, and assignments.
- ✅ **Task List:** Server-side pagination, search, sorting, and filtering.
- ✅ **Backend API:** Full RESTful API with validation, rate limiting, and error handling.
- ✅ **Database:** Structured PostgreSQL schema using Sequelize ORM.
- ✅ **Reusable Code:** Clean, feature-based backend architecture and a bespoke reusable UI component library on the frontend.
- ✅ **API Integration:** Fetches user data from JSONPlaceholder (with caching and rate-limit handling).
- ✅ **Task Details:** Dedicated page with editable fields and commenting system.
- ✅ **UI/UX:** Premium design with Tailwind CSS 4, micro-animations, loading states, and error handling.

### Bonus Features Included:
- 🎁 **JWT Authentication & Role-based Access:** Fully secured endpoints.
- 🎁 **Kanban Board:** Native HTML5 drag-and-drop task management.
- 🎁 **Dark Mode:** System-aware with manual toggle and localStorage persistence.
- 🎁 **Activity History (Audit Log):** Tracks every change made to a task.
- 🎁 **API Documentation:** Auto-generated interactive Swagger UI.

---

## 📁 Architecture Overview

The codebase is strictly organized to promote separation of concerns:

- **Backend** uses a 3-layer architecture:
  - `Routes` → `Controllers` (Request parsing) → `Services` (Business logic) → `Repositories` (DB queries).
- **Frontend** uses a component-driven approach:
  - `ui/` directory acts as an internal component library.
  - `hooks/` encapsulate data fetching and business logic.
  - `context/` manages global state (Theme, Auth).

---

## 📝 Assumptions Made
- Email addresses are assumed to be unique identifiers for users.
- Tasks can only be hard-deleted (no soft deletes required).
- The external API (JSONPlaceholder) does not require an API key, but the app simulates caching to prevent rate-limiting issues in production.
