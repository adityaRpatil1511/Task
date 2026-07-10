# Employee Task Management System

An enterprise-ready, production-quality **Employee Task Management System** designed using Clean Architecture, SOLID principles, and a scalable folder structure.

---

## 🛠 Tech Stack

### Frontend
- **React 19** + **TypeScript** + **Vite**
- **Redux Toolkit** (Global state management)
- **React Router v7** (Declarative routing & guards)
- **Tailwind CSS** (Premium dark/light styling)
- **React Hook Form** + **Zod** (Form validations)
- **Axios** (Token rotation interceptors)
- **Framer Motion** (Visual micro-animations)

### Backend
- **Node.js** + **Express.js** + **TypeScript**
- **Prisma ORM** + **MySQL Database**
- **JWT Sessioning** (Access Token + Refresh Token Cookies)
- **bcrypt** (Password encryption)
- **Multer** (Secure file attachments upload validation)
- **Nodemailer** (Mailer notifications)
- **ExcelJS** + **csv-writer** (Downloadable tabular reports)

### Quality & Infrastructure
- **Docker** + **Docker Compose**
- **Jest** + **ts-jest** (Service unit tests)
- **Swagger UI** (OpenAPI 3.0 interactive endpoints docs)

---

## 📁 Repository Structure

```
├── backend/
│   ├── prisma/             # Schema & Seed Script
│   ├── src/
│   │   ├── config/         # Server configurations
│   │   ├── controllers/    # Express controllers
│   │   ├── middleware/     # JWT Auth, Roles, Multer Upload, Validator checkpoints
│   │   ├── repositories/   # Prisma database queries layer
│   │   ├── routes/         # Router mounts
│   │   ├── services/       # Business logic (Mailer, Reports, Files, Task Scheduling)
│   │   ├── tests/          # Jest unit tests
│   │   ├── types/          # Express namespace overrides
│   │   ├── validators/     # express-validator schemas
│   │   └── app.ts          # Express application entrypoint
│   ├── dockerfile
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/            # Redux store & global CSS
│   │   ├── components/     # Reusable UI components (Table, Modal, Button, Skeletions)
│   │   ├── constants/      # Departments & Designation dropdown lists
│   │   ├── hooks/          # Custom state hooks (useAuth, useNotification)
│   │   ├── layouts/        # Page structures (Auth, Dashboard)
│   │   ├── pages/          # Login, Register, Dashboard, Tasks, Employees, Reports
│   │   ├── redux/          # Slices (auth, task, employee, notification, report)
│   │   ├── routes/         # Guarded routing setup
│   │   ├── services/       # Client services & Axios instance
│   │   ├── types/          # Type declarations
│   │   └── main.tsx        # React mounting entrypoint
│   ├── dockerfile
│   └── package.json
│
├── docker-compose.yml      # Multi-container orchestrator
└── README.md
```

---

## 🚀 Getting Started

### Option A: Local Execution (Recommended for verification)

#### Prerequisites
- **Node.js v20+** and **npm**
- **MySQL Server** running on `localhost:3306`

#### 1. Setup the Database
Create a database named `taskmanager` in your MySQL server:
```sql
CREATE DATABASE taskmanager;
```

#### 2. Install & Configure the Backend
Navigate to the `backend` folder, copy `.env.example` to `.env`, and customize your MySQL credentials:
```bash
cd backend
cp .env.example .env
```
Inside `.env`, customize the `DATABASE_URL`:
```ini
DATABASE_URL=mysql://root:password@localhost:3306/taskmanager
```
Install dependencies and run database migrations & seeding:
```bash
npm install
npx prisma db push
npx prisma db seed
```
Start the development server:
```bash
npm run dev
```
The API is now running at `http://localhost:5000`. You can inspect the interactive **Swagger Documentation** interface at `http://localhost:5000/api-docs`.

#### 3. Install & Configure the Frontend
In a new terminal window, navigate to the `frontend` folder:
```bash
cd frontend
npm install
npm run dev
```
The client app is now running at `http://localhost:5173`.

---

### Option B: Containerized Execution (Docker Compose)

Simply build and start the entire multi-container service stack from the root directory:
```bash
docker-compose up --build
```
This automatically boots:
- MySQL Container at port `3306`.
- Express Server Container at port `5000`.
- Nginx + React Client Container at port `5173`.

---

## 🔒 Test Accounts

After running the seed script, you can log in immediately using the following accounts:

1. **System Administrator**
   - **Email:** `admin@taskmanager.com`
   - **Password:** `AdminPassword123!`
   - **Access:** Global dashboards, full CRUD on employees & tasks, data reporting tables, CSV/Excel file exporting.

2. **Standard Employee**
   - **Email:** `john.doe@taskmanager.com`
   - **Password:** `Employee123!`
   - **Access:** Assigned tasks dashboard, task timeline calendar details, attachments upload, and status transitions.

---

## 🧪 Testing

To run the unit and integration tests written for authorization rules, timelines, and completed status guards:
```bash
cd backend
npm test
```
