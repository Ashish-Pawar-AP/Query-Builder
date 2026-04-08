# ⚡ Smart Query Builder & Management System

A full-stack MERN application for dynamically generating, managing, and organizing SQL query templates — no manual SQL writing required.

---

## ✨ Features

### Phase 1 — Core MVP
- **Query Template System** — Create reusable SQL templates with `{{placeholder}}` syntax
- **Dynamic Form Rendering** — Auto-generated forms (text, number, date, dropdown, textarea)
- **Real-time Query Generation** — SQL built instantly as you type
- **Syntax Highlighting** — Keywords highlighted in the output viewer
- **SQL Validation** — Warns on dangerous patterns (DELETE/UPDATE without WHERE)
- **Copy to Clipboard** — One-click copy
- **Export** — Download as `.sql` or `.json`

### Phase 2 — Auth & RBAC
- **JWT Authentication** — Secure login & registration
- **Role-Based Access** — Admin vs User permissions
- **First registered user = Admin** automatically

### Phase 3 — Dynamic Menu
- **Admin-controlled modules** — Create nested module/submodule trees
- **Link queries to menu items** — Queries accessible directly from sidebar navigation
- **Recursive nested menu** — Unlimited depth

### Phase 4 — Query Management
- **Version History** — Every edit saves a version snapshot
- **Rollback** — Restore any previous version
- **Favorites** — Star queries for quick access
- **Recent Queries** — Last 10 used queries tracked per user
- **Search & Filter** — Full-text search, type filter, tab views

### Phase 5 — Analytics
- **Activity Logging** — Every action tracked (logins, creates, updates, usage)
- **Analytics Dashboard** — Usage stats, top queries, type breakdown, recent activity

---

## 🗂️ Project Structure

```
smart-query-builder/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (JWT, bcrypt, favorites, recent)
│   │   ├── Query.js         # Query schema (fields, versions, tags, RBAC)
│   │   ├── Module.js        # Module/menu schema (nested, queryId link)
│   │   └── Activity.js      # Activity log schema
│   ├── routes/
│   │   ├── auth.js          # /api/auth — register, login, profile
│   │   ├── queries.js       # /api/queries — CRUD, usage, favorites, rollback
│   │   ├── modules.js       # /api/modules — CRUD, tree builder
│   │   ├── menu.js          # /api/menu — role-filtered dynamic menu
│   │   └── activity.js      # /api/activity — logs, analytics
│   ├── middleware/
│   │   └── auth.js          # JWT verification, adminOnly guard
│   ├── server.js            # Express + MongoDB entry point
│   ├── seed.js              # Demo data seeder
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx          # Sidebar, topbar, dynamic menu renderer
│   │   │   ├── DynamicForm.jsx     # Field renderer (all types)
│   │   │   ├── QueryOutputViewer.jsx # SQL output, syntax highlight, copy, export
│   │   │   ├── QueryCard.jsx       # Query card with favorite/edit/delete
│   │   │   └── FieldBuilder.jsx    # Admin field editor (add/remove/configure)
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── HomePage.jsx        # Query library (all/favorites/recent tabs)
│   │   │   ├── QueryBuilderPage.jsx # Main builder with live output
│   │   │   ├── CreateQueryPage.jsx  # Admin: create template
│   │   │   ├── EditQueryPage.jsx    # Admin: edit template + version note
│   │   │   ├── AnalyticsPage.jsx   # Admin: stats dashboard
│   │   │   ├── ModulesPage.jsx     # Admin: module tree manager
│   │   │   └── ProfilePage.jsx     # User profile, favorites, recent
│   │   ├── store/
│   │   │   ├── authStore.js        # Zustand auth store
│   │   │   └── queryStore.js       # Zustand query/favorites/recent store
│   │   └── utils/
│   │       ├── api.js              # Axios instance with JWT interceptors
│   │       └── queryEngine.js      # buildQuery, highlightSQL, validateFields
│   ├── Dockerfile
│   └── nginx.conf
│
├── docker-compose.yml
└── package.json
```

---

## 🚀 Quick Start

### Option A — Local Development

**Prerequisites:** Node.js 18+, MongoDB running locally

```bash
# 1. Clone and install
git clone <repo-url>
cd smart-query-builder
npm run install:all

# 2. Configure backend
cd backend
cp .env.example .env
# Edit .env — set MONGO_URI and JWT_SECRET

# 3. Seed demo data (optional)
npm run seed          # from root, or:
node backend/seed.js  # from backend/

# 4. Start both servers
cd ..
npm run dev
```

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api

### Option B — Docker

```bash
docker-compose up -d
# Then seed: docker exec sqb_backend node seed.js
```

---

## 🔑 Default Accounts (after seeding)

| Role  | Email               | Password  |
|-------|---------------------|-----------|
| Admin | admin@example.com   | admin123  |
| User  | user@example.com    | user123   |

> **Note:** Without seeding, the first registered account automatically becomes Admin.

---

## 🌐 API Reference

### Auth
| Method | Endpoint           | Auth | Description          |
|--------|--------------------|------|----------------------|
| POST   | /api/auth/register | ❌   | Register new user    |
| POST   | /api/auth/login    | ❌   | Login, get JWT token |
| GET    | /api/auth/me       | ✅   | Get current user     |
| PUT    | /api/auth/profile  | ✅   | Update name/password |

### Queries
| Method | Endpoint                        | Auth   | Description              |
|--------|---------------------------------|--------|--------------------------|
| GET    | /api/queries                    | ✅     | List queries (w/ search) |
| GET    | /api/queries/:id                | ✅     | Get single query         |
| POST   | /api/queries                    | Admin  | Create query template    |
| PUT    | /api/queries/:id                | Admin  | Update + save version    |
| DELETE | /api/queries/:id                | Admin  | Soft delete              |
| POST   | /api/queries/:id/use            | ✅     | Track usage              |
| POST   | /api/queries/:id/favorite       | ✅     | Toggle favorite          |
| POST   | /api/queries/:id/rollback/:idx  | Admin  | Rollback to version      |

### Modules
| Method | Endpoint         | Auth  | Description       |
|--------|------------------|-------|-------------------|
| GET    | /api/modules     | ✅    | Get module tree   |
| POST   | /api/modules     | Admin | Create module     |
| PUT    | /api/modules/:id | Admin | Update module     |
| DELETE | /api/modules/:id | Admin | Delete module     |

### Menu & Activity
| Method | Endpoint              | Auth  | Description                   |
|--------|-----------------------|-------|-------------------------------|
| GET    | /api/menu             | ✅    | Role-filtered dynamic menu    |
| GET    | /api/activity         | Admin | Full activity log             |
| GET    | /api/activity/analytics | Admin | Dashboard analytics          |
| GET    | /api/activity/mine    | ✅    | User's favorites & recent     |

---

## 🎨 Design System

| Token       | Value                          |
|-------------|--------------------------------|
| Font Display | Syne (700–800)                |
| Font Body   | DM Sans (400–600)              |
| Font Mono   | JetBrains Mono                 |
| Primary     | `#b0ff00` (acid green)         |
| Background  | `#030310` (deep ink)           |
| Surface     | `#0f0f3a` (ink-800)            |
| Border      | `#1e1e6a` (ink-700)            |

---

## 🔮 Roadmap (Future Phases)

- [ ] AI-assisted query suggestions (Anthropic API integration)
- [ ] Drag-and-drop query builder UI
- [ ] Multi-environment configs (Dev / Staging / Prod)
- [ ] Export to Postman/API testing tools
- [ ] User input preset saving
- [ ] Query sharing via public links

---

## 📄 License

MIT
