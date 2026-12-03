# OpsFlow — Enterprise Operations, SLA Routing & Governance Platform

OpsFlow is a full-stack B2B operations and service-delivery platform engineered with **Node.js, Express 5, TypeScript, Prisma ORM, PostgreSQL (Supabase), and React (Vite + Tailwind CSS)**. It enables distributed teams to manage active workstreams, enforce turnaround SLA deadlines, govern role-based permissions, and maintain a POPIA-aligned immutable audit trail.

---

## Key Capabilities & Role Portals

- **Role-Based Access Control (RBAC):** Three distinct workspace experiences tailored to user permissions (`ADMIN`, `MANAGER`, `MEMBER`):
  - **Executive Admin (`ADMIN`):** Full regional telemetry, pipeline stage distribution, team role governance (`PATCH /api/users/:id/role`), and compliance audit logs.
  - **Operations Lead (`MANAGER`):** Launches and archives workstreams, dispatches SLA tasks with deadlines, and manages QA reviews.
  - **Specialist Queue (`MEMBER`):** Focused execution view displaying personal assigned deliverables, overdue alerts, and one-click stage advancement.
- **SLA & Kanban Delivery Pipeline:** Four-stage board (`Backlog` → `In Execution` → `QA / Review` → `Resolved`) with priority escalations (`LOW`, `MEDIUM`, `HIGH`, `URGENT`), automatic overdue detection, and real-time filtering.
- **Immutable Compliance Ledger:** Automatically records user provisioning, role updates, workstream lifecycle changes, and task mutations to a PostgreSQL `AuditLog` table.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Axios, Lucide Icons |
| **Backend** | Node.js, Express 5, TypeScript, Zod Validation, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS |
| **Database & ORM** | PostgreSQL (Supabase), Prisma ORM v6 |

---

## Project Architecture

```text
opsflow-workspace/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma        # Relational models: User, Project, Task, AuditLog
│   └── src/
│       ├── config/              # Singleton Prisma client
│       ├── middlewares/         # JWT authentication & role authorization guards
│       ├── modules/
│       │   ├── auth/            # Registration, login, session verification
│       │   ├── projects/        # Workstream CRUD & ownership enforcement
│       │   ├── tasks/           # Kanban & SLA task management with filters
│       │   ├── users/           # Team directory & RBAC role provisioning
│       │   └── dashboard/       # Aggregated KPI telemetry & audit ledger
│       └── utils/               # Centralized audit logging helper
└── frontend/
    └── src/
        ├── api/                 # Axios client with automatic JWT interceptor
        ├── components/          # Workspace shell & custom brand identity
        ├── context/             # Persistent AuthContext & protected routing
        └── pages/               # Command Center, Workboard, Workstreams, Team, Audit
```

---

## Local Setup

### 1. Backend API
```bash
cd backend
npm install
cp .env.example .env   # Add your PostgreSQL DATABASE_URL and JWT_SECRET
npx prisma generate
npx prisma db push
npm run dev            # Starts API on http://localhost:5000
```

### 2. Frontend Client
```bash
cd frontend
npm install
npm run dev            # Starts Vite client on http://localhost:5173
```
