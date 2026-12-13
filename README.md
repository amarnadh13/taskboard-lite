# TaskBoard Lite — Bug & Sprint Issue Tracker

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) issue and sprint task tracker built for small engineering teams and student project groups to log bugs, prioritize features, and move work cleanly through a 3-stage workflow (`To Do` → `In Progress` → `Done`).

---

## Problem Statement

Small development teams and student project groups often rely on messy spreadsheets or overly complex enterprise tools to track bugs and sprint tasks. **TaskBoard Lite** provides a focused, lightweight workspace where teams can capture issues with clear priority and ownership, filter work immediately, and spot overdue items at a glance.

---

## Features & Functionality

- **Live Summary Metrics (`StatsBar`):** Displays counts for Total Issues, To Do, In Progress, Done, High Priority Open, and Overdue tasks using MongoDB aggregation.
- **Kanban Board & List Views:** Toggle between a 3-column Kanban board (`To Do`, `In Progress`, `Done`) and a tabular List view.
- **Full CRUD Workflows:** Create, edit, transition statuses in one click, and delete tasks with inline confirmation.
- **Search, Filter & Sort:** Debounced text search across title, description, and assignee; filter by Priority (`High`, `Medium`, `Low`), Type (`Bug`, `Feature`, `Improvement`), and Status; sort by Newest, Highest Priority, Earliest Due Date, or Oldest.
- **Client + Server Validation & Error Handling:** Enforces field rules on both React forms and Express/Mongoose endpoints, returning structured JSON errors (`{ success: false, message, details }`) for invalid inputs, bad MongoDB ObjectIds, and missing resources.
- **Seed Script & Automated Integration Tests:** Includes a sample data seeder (`npm run seed`) and Node integration tests (`npm test`) against an isolated test database.

---

## Tech Stack

- **Database:** MongoDB + Mongoose ODM
- **Backend:** Node.js + Express.js + CORS + dotenv
- **Frontend:** React 18 + Vite + Modular CSS
- **Testing:** Node.js built-in test runner (`node --test`), `node:assert/strict`, and native `fetch`

---

## Application Architecture

```text
taskboard-lite/
├── backend/
│   ├── server.js                      # Loads .env, connects MongoDB, starts HTTP server
│   ├── src/
│   │   ├── app.js                     # Express middleware, routes, 404 & error handling
│   │   ├── config/db.js               # Mongoose connection helper
│   │   ├── models/Task.js             # Mongoose schema, enums, priorityRank sync hook
│   │   ├── controllers/taskController.js # CRUD, stats aggregation, query filters
│   │   ├── routes/taskRoutes.js       # /api/tasks endpoints
│   │   ├── middleware/errorMiddleware.js # Centralized 404 and error JSON formatter
│   │   ├── utils/
│   │   │   ├── AppError.js            # Operational error class with HTTP status codes
│   │   │   └── validateTask.js        # Payload validation, regex-safe search, sort map
│   │   └── seed/seedTasks.js          # Sample sprint tasks seeder
│   └── tests/tasks.test.js            # API integration test suite
└── frontend/
    ├── vite.config.js                 # Vite dev server with /api proxy to port 5000
    └── src/
        ├── App.jsx                    # State orchestration, debounced search, notifications
        ├── api/taskApi.js             # Fetch wrapper for backend REST endpoints
        ├── constants/taskOptions.js   # Shared statuses, priorities, types, sort options
        ├── utils/dateUtils.js         # UTC-consistent due date formatting & overdue checks
        └── components/
            ├── Navbar.jsx             # App header, Board/List toggle, + New Task button
            ├── StatsBar.jsx           # KPI summary cards
            ├── FilterBar.jsx          # Search, filters, sort selector, Reset button
            ├── TaskBoard.jsx          # Kanban columns & List table views
            ├── TaskCard.jsx           # Issue card with badges, move & delete controls
            └── TaskModal.jsx          # Create/Edit modal with client & server errors
```

### API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Checks Express server and MongoDB connection state |
| `GET` | `/api/tasks/stats` | Returns aggregate counts (`total`, `todo`, `inProgress`, `done`, `highPriorityOpen`, `overdue`) |
| `GET` | `/api/tasks` | Lists tasks with optional `status`, `priority`, `type`, `search`, and `sort` query params |
| `GET` | `/api/tasks/:id` | Fetches a single task by MongoDB ObjectId |
| `POST` | `/api/tasks` | Creates a new validated task |
| `PATCH` | `/api/tasks/:id` | Updates one or more fields (including status transitions) |
| `DELETE` | `/api/tasks/:id` | Deletes a task by ID |

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js** (v18+ recommended; tested on v22.18.0)
- **MongoDB Community Server** running locally on `127.0.0.1:27017` (or a MongoDB Atlas URI)

### 1. Configure & Install Backend
```bash
cd backend
cp .env.example .env
npm install
```
*(On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.)*

Default `backend/.env` values:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskboard_lite
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 2. Configure & Install Frontend
```bash
cd ../frontend
cp .env.example .env
npm install
```

---

## Running the Application

### 1. (Optional) Seed Sample Tasks
```bash
cd backend
npm run seed
```

### 2. Start Backend Server (Terminal 1)
```bash
cd backend
npm run dev
```
The API runs at `http://localhost:5000`.

### 3. Start Frontend Dev Server (Terminal 2)
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Running Tests

The backend includes automated API integration tests (`backend/tests/tasks.test.js`) using an isolated test database (`taskboard_lite_test`):

```bash
cd backend
npm test
```

---

## Screenshots / Demonstration

![TaskBoard Lite Kanban Board](docs/screenshots/board-view.png)


---

## Known Limitations

- **No User Authentication Yet:** Currently operates as a single shared board without login/JWT user accounts; assignees are stored as text labels.
- **No Real-Time Multi-User Sync:** Changes made in one browser tab appear in another tab on refresh or action rather than via WebSockets.
- **Button-Based Status Transitions:** Moving tasks across columns uses accessible status buttons and dropdowns rather than pointer drag-and-drop.

---
