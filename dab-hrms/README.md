# DAB Enterprise LTD — Human Resource Management System

A complete, full-stack HRMS for DAB Enterprise LTD, a building tools and construction materials company based in Kigali, Rwanda.

---

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React.js, Vite, Tailwind CSS, Axios, React Router DOM |
| Backend    | Node.js, Express.js                     |
| Database   | MongoDB, Mongoose                       |
| Auth       | express-session, bcryptjs               |

---

## Project Structure

```
dab-hrms/
├── backend/
│   ├── config/db.js            # MongoDB connection
│   ├── controllers/            # Business logic
│   │   ├── authController.js
│   │   ├── departmentController.js
│   │   ├── positionController.js
│   │   ├── employeeController.js
│   │   └── userController.js
│   ├── middleware/auth.js      # Session guards
│   ├── models/                 # Mongoose schemas
│   │   ├── Department.js
│   │   ├── Position.js
│   │   ├── Employee.js
│   │   └── User.js
│   ├── routes/                 # Express routers
│   │   ├── auth.js
│   │   ├── departments.js
│   │   ├── positions.js
│   │   ├── employees.js
│   │   └── users.js
│   ├── seed.js                 # Sample data seeder
│   ├── server.js               # App entry point
│   ├── .env.example            # Environment template
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/         # Sidebar, TopBar, Layout
    │   │   └── common/         # Modal, ConfirmDialog, SearchBar, StatCard
    │   ├── context/AuthContext.jsx
    │   ├── pages/              # Login, Dashboard, Departments, Positions, Employees, Users, Reports
    │   ├── services/api.js     # Axios API client
    │   ├── App.jsx
    │   └── main.jsx
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## Prerequisites

- **Node.js** v18 or higher
- **MongoDB** — local install OR [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier)
- **npm** or **pnpm**

---

## Installation & Setup

### 1. Set up the Backend

```bash
cd backend
npm install
```

Create your environment file:
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/dab_hrms
SESSION_SECRET=change_this_to_a_long_random_string
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

> **MongoDB Atlas**: Replace `MONGODB_URI` with your Atlas connection string:
> `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/dab_hrms`

### 2. Seed Sample Data (Optional but Recommended)

```bash
cd backend
node seed.js
```

This creates:
- 6 departments (Sales, Operations, Finance, HR, Procurement, IT)
- 10 positions with qualifications
- 10 employees (3 on leave, 1 on mission, rest active)
- 2 user accounts:
  - **Admin**: `username=admin` / `password=admin123`
  - **HR User**: `username=marie.hr` / `password=hr1234`

### 3. Start the Backend

```bash
cd backend
npm run dev       # development (nodemon)
# or
npm start         # production
```

Backend runs at: `http://localhost:5000`

### 4. Set up the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login with username & password |
| POST | `/api/auth/logout` | Logout and destroy session |
| GET  | `/api/auth/session` | Get current session info |
| POST | `/api/auth/forgot-password` | Generate password reset token |
| POST | `/api/auth/reset-password` | Reset password using token |

### Departments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/departments?search=` | List all departments |
| POST | `/api/departments` | Create department (admin) |
| PUT | `/api/departments/:id` | Update department (admin) |
| DELETE | `/api/departments/:id` | Delete department (admin) |

### Positions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/positions?search=` | List all positions |
| POST | `/api/positions` | Create position (admin) |
| PUT | `/api/positions/:id` | Update position (admin) |
| DELETE | `/api/positions/:id` | Delete position (admin) |

### Employees
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/employees?search=&status=&department=` | List employees with filters |
| GET | `/api/employees/:id` | Get single employee |
| POST | `/api/employees` | Register employee (admin) |
| PUT | `/api/employees/:id` | Update employee (admin) |
| DELETE | `/api/employees/:id` | Delete employee (admin) |
| GET | `/api/employees/stats/dashboard` | Dashboard statistics |
| GET | `/api/employees/reports/leave` | Leave status report |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List all users (admin) |
| POST | `/api/users` | Create user account (admin) |
| PUT | `/api/users/:id` | Update user (admin) |
| DELETE | `/api/users/:id` | Delete user (admin) |

---

## Employee Statuses

| Status | Description |
|--------|-------------|
| Active | Currently working |
| On Leave | Temporary absence |
| On Mission | On external assignment |
| Left | No longer employed |
| Blacklisted | Terminated with record |
| Deceased | Deceased |

---

## Features

- **Secure Authentication** — Session-based login/logout with bcrypt password hashing
- **Password Recovery** — Token-based password reset flow
- **Role-Based Access** — Admin and regular user roles
- **Dashboard** — Live stats: total employees, departments, positions, on leave, on mission
- **Employee Management** — Full CRUD with search, filtering by status and department, view details modal
- **Department Management** — CRUD with duplicate prevention
- **Position Management** — CRUD with qualification tracking
- **User Accounts** — Create/manage system user accounts linked to employees
- **Leave Report** — Printable report of employees on leave grouped by department
- **Validation** — Frontend and backend input validation
- **Responsive UI** — Works on desktop, tablet, and mobile

---

## Production Deployment

### Frontend (build static files)
```bash
cd frontend
npm run build
# Serve the dist/ folder with Nginx or any static host
```

### Backend
```bash
cd backend
# Set NODE_ENV=production in .env
npm start
```

> For production, use a process manager like **PM2**:
> ```bash
> npm install -g pm2
> pm2 start server.js --name dab-hrms-api
> ```

---

## Security Notes

- Change `SESSION_SECRET` to a long random string in production
- Set `NODE_ENV=production` and `secure: true` for cookies over HTTPS
- Use MongoDB Atlas with IP whitelisting in production
- Never commit your `.env` file

---

*DAB Enterprise LTD — Kigali, Rwanda*
