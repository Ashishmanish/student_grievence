# Student Grievance Management System

A full-stack web application built with the **MERN Stack** (MongoDB, Express, React, Node.js) for managing student grievances.

## Features
- ✅ Student Registration & Login (JWT Authentication)
- ✅ Submit, View, Update, Delete Grievances
- ✅ Search grievances by title
- ✅ Protected dashboard (auth required)
- ✅ Bcrypt password hashing

## Tech Stack
| Layer | Tech |
|-------|------|
| Frontend | React.js (Vite) |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas |
| Auth | JWT + bcryptjs |

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/register | Register student | ❌ |
| POST | /api/login | Login student | ❌ |
| POST | /api/grievances | Submit grievance | ✅ |
| GET | /api/grievances | Get all grievances | ✅ |
| GET | /api/grievances/:id | Get grievance by ID | ✅ |
| PUT | /api/grievances/:id | Update grievance | ✅ |
| DELETE | /api/grievances/:id | Delete grievance | ✅ |
| GET | /api/grievances/search?title=xyz | Search grievances | ✅ |

## Local Setup

### 1. Backend
```bash
cd server
npm install
# Edit .env with your MongoDB URI
node index.js
```

### 2. Frontend
```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`

## Deployment
- **Backend**: Deployed on [Render](https://render.com)
- **Frontend**: Deployed on [Render](https://render.com) (static site)
- **Database**: MongoDB Atlas
