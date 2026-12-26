# FlowForge — Project Management System

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) Project Management System with interactive UI/UX, Recharts analytics, 4-role RBAC, drag-and-drop Kanban, live focus timer, time tracking, file sharing, and complete Software Engineering documentation.

## Folder Structure

```
├── client/          # React + Vite + Tailwind CSS + Recharts frontend
├── server/          # Node.js + Express + Mongoose + Multer backend
└── docs/            # Software Engineering Practicals (SDLC, SRS, UML, DFD, Test Cases, etc.)
```

## Quick Start

### 1. Backend Setup
```bash
cd server
npm install
npm run seed    # Seeds demo users, teams, projects, tasks, milestones, comments & notifications
npm run dev     # Starts Express API on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev     # Starts Vite dev server on http://localhost:5173
```

## Demo Accounts (Password: `password123`)
| Role | Email |
| :--- | :--- |
| **Admin** | `admin@flowforge.io` |
| **Project Manager** | `pm@flowforge.io` |
| **Team Member** | `priya@flowforge.io` |
| **Client** | `client@flowforge.io` |
