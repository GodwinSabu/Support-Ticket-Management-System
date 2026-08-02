# SupportDesk AI — AI-Powered Customer Support Ticket Management System

A complete MERN-stack customer support platform with role-based dashboards, the full
ticket lifecycle, and an AI assistant powered by the Google Gemini API.

<p>
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" />
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs&logoColor=white" />
  <img alt="Express" src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white" />
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white" />
  <img alt="Gemini" src="https://img.shields.io/badge/Google-Gemini-4285F4?logo=google&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white" />
</p>

---

## Table of contents

1. [Project description](#project-description)
2. [Live links](#live-links)
3. [Test credentials](#test-credentials)
4. [Features](#features)
5. [Technologies used](#technologies-used)
6. [Screenshots](#screenshots)
7. [Folder structure](#folder-structure)
8. [Installation](#installation)
9. [Environment variables](#environment-variables)
10. [Running the backend](#running-the-backend)
11. [Running the frontend](#running-the-frontend)
12. [Database models](#database-models)
13. [API endpoints](#api-endpoints)
14. [Postman collection](#postman-collection)
15. [Deployment](#deployment)
16. [Security](#security)
17. [Known limitations](#known-limitations)

---

## Project description

SupportDesk AI lets customers raise and track support tickets, and lets administrators
triage the entire queue. Every registered user gets a personal dashboard, can create
tickets with a category and priority, filter their own history, and talk to a Gemini-backed
assistant whose conversation history is stored privately against their account.

Administrators get a separate dashboard with live statistics, a searchable and filterable
view of every ticket, the ability to change status and priority, assign tickets to a support
person, delete tickets, and browse all registered users.

Role separation is enforced **on the server**. The React route guards are a convenience
layer only — editing `localStorage` in the browser does not grant access to admin data,
because every admin endpoint independently verifies the JWT and the user's role.

---

## Live links

| Resource | URL |
| --- | --- |
| **Live application** | https://support-ticket-management-system-red.vercel.app |
| **Backend API** | https://supportdesk-ai-api.onrender.com |
| API health check | https://supportdesk-ai-api.onrender.com/api/health |
| GitHub repository | https://github.com/GodwinSabu/Support-Ticket-Management-System |

> The health endpoint reports database connectivity and whether the Gemini key is
> configured, which makes it the fastest way to confirm the deployment is healthy.
>
> **Note:** the backend runs on Render's free tier, which sleeps after 15 minutes of
> inactivity. The first request after an idle period can take 30–60 seconds to respond
> while the instance wakes. Every subsequent request is fast.

---

## Test credentials

Created by `npm run seed` in the `backend` folder.

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@support.com` | `Admin@123` |
| **User** | `user@test.com` | `User@123` |

The login page has one-click buttons that fill either account, so no typing is needed.
The seed also inserts eight realistic tickets spread across every category, priority and
status, so the dashboards are populated immediately.

---

## Features

### Authentication
- User registration with full name, email and password
- User login and admin login through the same endpoint
- Passwords hashed with **bcrypt** (cost factor 12) before storage
- **JWT** authentication with a configurable expiry
- Protected routes on both the frontend and the backend
- Role-based authorization (`user` / `admin`)
- Logout, and a user profile page
- Registration always creates a `user`; admin accounts come from the seed script

### User features
- Personal dashboard with counts for total, open, in-progress and resolved tickets
- Create a ticket with title, description, category and priority
- View all of their own tickets, newest first
- View the complete details of any ticket they own
- Edit an **Open** ticket
- Delete an **Open** ticket
- Filter their tickets by status and priority
- Chat with the Gemini AI assistant
- Review previous chatbot conversations
- Clear their chat history
- A user can never view, edit or delete another user's ticket or chat history

### Admin features
- Admin dashboard with the six required statistics plus a category breakdown chart
- View every registered user, with a ticket count per user and name/email search
- View every ticket in the system
- Filter by status, category and priority, and search title, description and assignee
- Update ticket status (Open → In Progress → Resolved)
- Change ticket priority
- Assign a ticket to a named support person
- Delete any ticket
- Inline status and priority controls directly in the ticket table

### AI chatbot
- Accepts questions from logged-in users only
- The browser talks only to our backend; the backend calls Gemini server-side
- Renders the AI response with light markdown formatting
- Animated typing indicator while waiting
- Handles invalid input, missing keys, quota limits, safety blocks and network errors
  with specific, human-readable messages
- Stores each message and response in MongoDB against the user's id
- Replays the last few turns to Gemini so follow-up questions keep their context
- History is scoped to the logged-in user and can be cleared at any time

### Interface
- Responsive layout from 375 px phones to wide desktops
- Light and dark themes with a toggle, persisted and applied before first paint
- Responsive navigation bar with role-based links and a mobile drawer
- Loading skeletons, spinners, toast confirmations and inline error messages
- Confirmation dialogs before destructive actions
- Client-side form validation mirroring every server-side rule
- Dedicated Unauthorized (403) and Not Found (404) pages

---

## Technologies used

### Frontend
| Package | Purpose |
| --- | --- |
| React 18 | UI library |
| React Router DOM 6 | Client-side routing and route guards |
| Axios | HTTP client with token and error interceptors |
| Context API | Global auth and theme state |
| Tailwind CSS 3 | Styling and design system |
| react-hot-toast | Toast notifications |
| react-icons | Icon set |
| Vite 5 | Build tool and dev server |

### Backend
| Package | Purpose |
| --- | --- |
| Node.js + Express 4 | HTTP server and routing |
| MongoDB + Mongoose 8 | Database and ODM |
| jsonwebtoken | JWT signing and verification |
| bcryptjs | Password hashing |
| @google/genai | Official Google Gen AI SDK |
| express-validator | Request validation |
| helmet | Secure HTTP headers |
| express-rate-limit | Brute-force and abuse protection |
| cors | Cross-origin configuration |
| morgan | Request logging (development only) |

---

## Screenshots

| | |
| --- | --- |
| **Landing page** | **Login** |
| ![Landing](docs/screenshots/landing.png) | ![Login](docs/screenshots/login.png) |
| **User dashboard** | **My tickets** |
| ![User dashboard](docs/screenshots/user-dashboard.png) | ![My tickets](docs/screenshots/my-tickets.png) |
| **Create ticket** | **Ticket details** |
| ![Create ticket](docs/screenshots/create-ticket.png) | ![Ticket details](docs/screenshots/ticket-details.png) |
| **Admin dashboard** | **All tickets (admin)** |
| ![Admin dashboard](docs/screenshots/admin-dashboard.png) | ![Admin tickets](docs/screenshots/admin-tickets.png) |
| **Registered users (admin)** | **AI chatbot** |
| ![Admin users](docs/screenshots/admin-users.png) | ![Chatbot](docs/screenshots/chatbot.png) |
| **Dark mode** | **Mobile layout** |
| ![Dark mode](docs/screenshots/dark-mode.png) | ![Mobile](docs/screenshots/mobile-dashboard.png) |

---

## Folder structure

```
ai-support-ticket-system/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── adminController.js      # Dashboard stats, all tickets/users, status, priority, assign, delete
│   │   │   ├── authController.js       # Register, login, profile, logout
│   │   │   ├── chatController.js       # Gemini chat, history, clear history
│   │   │   └── ticketController.js     # User ticket CRUD with ownership checks
│   │   ├── middleware/
│   │   │   ├── auth.js                 # protect (JWT) + authorize (roles)
│   │   │   ├── errorHandler.js         # Centralized error handling + 404 handler
│   │   │   ├── sanitize.js             # Strips Mongo operators from input
│   │   │   └── validate.js             # express-validator result formatter
│   │   ├── models/
│   │   │   ├── Chat.js
│   │   │   ├── Ticket.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── adminRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── chatRoutes.js
│   │   │   └── ticketRoutes.js
│   │   ├── utils/
│   │   │   ├── gemini.js               # Gemini client, system prompt, error mapping
│   │   │   ├── generateToken.js
│   │   │   └── seed.js                 # Demo accounts + sample tickets
│   │   └── server.js                   # App bootstrap, CORS, helmet, rate limits
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── _redirects                  # SPA fallback for Netlify
│   ├── src/
│   │   ├── components/
│   │   │   ├── FilterBar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── TicketCard.jsx
│   │   │   ├── TicketForm.jsx
│   │   │   └── ui.jsx                  # Badges, modal, spinner, empty state, fields
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── lib/
│   │   │   └── constants.js            # Enums, badge styles, date helpers
│   │   ├── pages/                      # 15 route components
│   │   ├── services/
│   │   │   └── api.js                  # Axios instance + typed endpoint helpers
│   │   ├── App.jsx                     # Route map
│   │   ├── index.css                   # Tailwind layers + design tokens
│   │   └── main.jsx
│   ├── .env.example
│   ├── netlify.toml
│   ├── vercel.json                     # SPA rewrites so refresh never 404s
│   ├── tailwind.config.js
│   └── package.json
│
├── docs/
│   ├── SupportDesk-AI.postman_collection.json
│   └── screenshots/
├── render.yaml                         # Render Blueprint for the backend
├── .gitignore
└── README.md
```

---

## Installation

**Prerequisites:** Node.js 18+, npm, and either a local MongoDB instance or a free
MongoDB Atlas cluster.

```bash
git clone <your-repository-url>
cd ai-support-ticket-system
```

Install both halves:

```bash
cd backend && npm install
cd ../frontend && npm install
```

---

## Environment variables

### Backend — `backend/.env`

Copy the template and fill it in:

```bash
cd backend
cp .env.example .env
```

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | no | Port to listen on. Defaults to `5000`. |
| `MONGODB_URI` | **yes** | MongoDB connection string. |
| `JWT_SECRET` | **yes** | Secret used to sign JWTs. Use a long random string. |
| `JWT_EXPIRE` | no | Token lifetime. Defaults to `7d`. |
| `GEMINI_API_KEY` | **yes** (for chat) | Google Gemini API key. |
| `GEMINI_MODEL` | no | Defaults to `gemini-flash-latest`. |
| `CLIENT_URL` | **yes** | Allowed frontend origin(s), comma-separated. |
| `NODE_ENV` | no | `development` or `production`. |

Generate a strong JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**Getting a Gemini API key:** create one at <https://aistudio.google.com/apikey>.
Keys from Google AI Studio begin with `AIza`. The key is read only by the backend and is
never sent to the browser.

> **Model note:** `GEMINI_MODEL` defaults to `gemini-flash-latest`, a rolling alias.
> Pinned versions such as `gemini-2.5-flash` are eventually closed to new API keys and
> then return `404 … no longer available to new users`, which would silently break the
> chatbot. If a configured model 404s, the backend retries once on the alias
> automatically. To see exactly which models your key can use:
>
> ```bash
> curl -H "x-goog-api-key: $GEMINI_API_KEY" https://generativelanguage.googleapis.com/v1beta/models
> ```

### Frontend — `frontend/.env`

```bash
cd frontend
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the API **including `/api`**, e.g. `http://localhost:5000/api` |

> Anything prefixed with `VITE_` is inlined into the public bundle. Never put the Gemini
> key, the JWT secret or the Mongo URI here.

---

## Running the backend

```bash
cd backend
npm run seed     # creates the demo accounts and sample tickets (run once)
npm run dev      # development, with nodemon
# or
npm start        # production
```

The API starts on <http://localhost:5000>. Confirm it is healthy:

```bash
curl http://localhost:5000/api/health
```

```json
{
  "success": true,
  "message": "API is healthy",
  "database": "connected",
  "aiConfigured": true,
  "timestamp": "2026-08-02T00:00:00.000Z"
}
```

The server refuses to start if `MONGODB_URI` or `JWT_SECRET` is missing, and logs a
warning if `GEMINI_API_KEY` is absent (the chatbot then returns a clear `503`).

---

## Running the frontend

```bash
cd frontend
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```

Run the backend and the frontend in two terminals. Vite also proxies `/api` to
`localhost:5000` in development.

---

## Database models

### User

| Field | Type | Notes |
| --- | --- | --- |
| `fullName` | String | Required, 2–50 characters |
| `email` | String | Required, unique, lowercased, format-validated |
| `password` | String | Required, min 6 chars, bcrypt-hashed, `select: false` |
| `role` | String | `user` \| `admin`, defaults to `user` |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps |

`password` uses `select: false`, so it is excluded from every query unless explicitly
requested — API responses can never leak the hash.

### Ticket

| Field | Type | Notes |
| --- | --- | --- |
| `title` | String | Required, 5–100 characters |
| `description` | String | Required, 10–2000 characters |
| `category` | String | Technical Issue, Payment Issue, Account Issue, Product Enquiry, General Support, Other |
| `priority` | String | Low \| Medium \| High, defaults to Medium |
| `status` | String | Open \| In Progress \| Resolved, defaults to **Open** |
| `createdBy` | ObjectId → User | Required, indexed |
| `assignedTo` | String | Defaults to `Unassigned` |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps |

Indexed on `createdBy`, `status`, `priority` and `category` for fast filtering.

### Chat

| Field | Type | Notes |
| --- | --- | --- |
| `userId` | ObjectId → User | Required, indexed |
| `userMessage` | String | Required |
| `aiResponse` | String | Required |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps |

---

## API endpoints

Base URL: `http://localhost:5000/api`

Protected routes require `Authorization: Bearer <token>`.

### Authentication

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new user |
| `POST` | `/auth/login` | Public | Log in as user or admin |
| `GET` | `/auth/profile` | Private | Get the logged-in user's profile |
| `POST` | `/auth/logout` | Private | Log out |

### Tickets (user)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/tickets` | Private | Create a ticket (always starts `Open`) |
| `GET` | `/tickets/my-tickets` | Private | List own tickets — `?status=`, `?priority=`, `?search=` |
| `GET` | `/tickets/:id` | Private | Get one ticket (owner or admin only) |
| `PATCH` | `/tickets/:id` | Private | Partially update an **Open** ticket you own |
| `DELETE` | `/tickets/:id` | Private | Delete an **Open** ticket you own |

### Admin

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/admin/dashboard` | Admin | Statistics + category breakdown |
| `GET` | `/admin/tickets` | Admin | All tickets — `?status=`, `?category=`, `?priority=`, `?search=` |
| `GET` | `/admin/users` | Admin | All users with ticket counts — `?search=` |
| `PATCH` | `/admin/tickets/:id/status` | Admin | Update status |
| `PATCH` | `/admin/tickets/:id/priority` | Admin | Update priority |
| `PATCH` | `/admin/tickets/:id/assign` | Admin | Assign to a support person |
| `DELETE` | `/admin/tickets/:id` | Admin | Delete any ticket |

### Chatbot

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/chat` | Private | Send a message, get the AI reply |
| `GET` | `/chat/history` | Private | The logged-in user's conversation |
| `DELETE` | `/chat/history` | Private | Clear the logged-in user's conversation |

### Utility

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | API banner |
| `GET` | `/api/health` | Public | Health, DB state, AI configuration |

### Response shapes

Success:

```json
{ "success": true, "message": "Ticket created successfully", "data": { "...": "..." } }
```

List:

```json
{ "success": true, "count": 8, "data": [] }
```

Error:

```json
{ "success": false, "message": "Only Open tickets can be edited by users" }
```

Validation error:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "title", "message": "Title must be between 5 and 100 characters" }]
}
```

### Status codes

| Code | Meaning |
| --- | --- |
| `200` | OK |
| `201` | Created |
| `400` | Validation failed, invalid ObjectId, or a rule was violated |
| `401` | Missing, invalid or expired token; wrong credentials |
| `403` | Authenticated but not permitted (wrong role, or another user's resource) |
| `404` | Resource or route not found |
| `429` | Rate limit exceeded |
| `500`/`502`/`503` | Server or upstream AI failure |

---

## Postman collection

Import `docs/SupportDesk-AI.postman_collection.json` — 30 requests across 5 folders.

1. Set the `baseUrl` variable (defaults to `http://localhost:5000`).
2. Run **Auth → Login User** and **Auth → Login Admin**; test scripts capture the tokens
   into collection variables automatically.
3. Run **Tickets → Create Ticket** to populate `ticketId`; everything else then works as-is.

The collection includes negative tests proving the security rules: wrong password → `401`,
missing token → `401`, a user calling an admin route → `403`, invalid ObjectId → `400`,
and invalid payloads → `400`.

---

## Deployment

### 1. Database — MongoDB Atlas

1. Create a free M0 cluster at <https://www.mongodb.com/atlas>.
2. **Database Access** → add a user with a strong password.
3. **Network Access** → allow `0.0.0.0/0` so Render can connect.
4. Copy the connection string and append the database name:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/support-tickets`

### 2. Backend — Render

Either use the included blueprint (**New → Blueprint**, pick this repo — `render.yaml`
is detected automatically) or configure a Web Service by hand:

| Setting | Value |
| --- | --- |
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |

Add the environment variables: `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`,
`NODE_ENV=production`, and `CLIENT_URL` (set after step 3).

Then seed the production database once, from your machine, with `backend/.env` pointing
at the Atlas URI:

```bash
cd backend && npm run seed
```

### 3. Frontend — Vercel

| Setting | Value |
| --- | --- |
| Root Directory | `frontend` |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

Add one environment variable:

```
VITE_API_URL = https://your-backend.onrender.com/api
```

`vercel.json` rewrites every path to `index.html`, so refreshing on a deep link such as
`/tickets/abc123` works instead of 404ing. Netlify users get the same via `netlify.toml`
and `public/_redirects`.

### 4. Connect the two

Set `CLIENT_URL` on Render to your Vercel URL and redeploy the backend:

```
CLIENT_URL = https://your-app.vercel.app
```

`CLIENT_URL` accepts a comma-separated list, so you can keep local development working
at the same time:

```
CLIENT_URL = http://localhost:5173,https://your-app.vercel.app
```

### Deployment checklist

- [ ] `GET /api/health` returns `"database": "connected"` and `"aiConfigured": true`
- [ ] Registration and login work on the live site
- [ ] `CLIENT_URL` exactly matches the deployed frontend origin — no trailing slash
- [ ] `VITE_API_URL` ends in `/api`
- [ ] A hard refresh on a deep link does not 404
- [ ] The chatbot returns a response
- [ ] A user account cannot reach `/admin`

> **Note on Render's free tier:** the service sleeps after inactivity, so the first
> request after an idle period can take 30–60 seconds. This is a platform behaviour,
> not an application bug.

---

## Security

| Requirement | Implementation |
| --- | --- |
| Password encryption | bcrypt, cost factor 12, hashed in a Mongoose `pre('save')` hook |
| JWT authentication | Signed with `JWT_SECRET`, verified per request by `protect` |
| Protected API endpoints | `protect` middleware on every private route |
| Role-based authorization | `authorize('admin')` on every `/api/admin` route |
| Input validation | express-validator on all writes, plus schema-level rules |
| Input sanitization | Custom middleware strips `$`-prefixed and dotted keys from body/query/params |
| No passwords in responses | `select: false` on the password field |
| No secrets exposed | All secrets are backend-only env vars; `.env` is gitignored |
| Ticket isolation | Ownership compared against `req.user._id` before read, update or delete |
| Chat isolation | Every chat query is scoped by `userId` |
| Gemini key safety | Read only in `backend/src/utils/gemini.js`; never sent to the client |
| CORS | Explicit origin allowlist from `CLIENT_URL`, credentials enabled |
| Invalid/expired tokens | Mapped to `401` with distinct messages |
| Centralized error handling | Single error middleware normalizes every failure shape |
| Secure headers | helmet |
| Abuse protection | Rate limits: 300/15 min general, 30/15 min auth, 15/min chat |

**Verify role isolation yourself:**

```bash
# Log in as the normal user
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"User@123"}' | jq -r .data.token)

# Attempt an admin route — expect 403
curl -i http://localhost:5000/api/admin/dashboard -H "Authorization: Bearer $TOKEN"
```

---

## Known limitations

These are deliberate scope decisions for a 24-hour machine test, not defects:

- **`assignedTo` is a free-text name**, not a reference to a support-agent user record.
  The spec asks for assignment to "a support person"; a full agent role and directory
  would be the natural next step.
- **No password reset or email verification.** No mail provider is wired up.
- **No refresh tokens.** A JWT lasts seven days; when it expires the user signs in again.
  The client detects a `401` and redirects to login with a notice.
- **No pagination.** Ticket and user lists return every matching row. Fine at demo scale;
  a real deployment would need cursor pagination.
- **No ticket comment thread.** Users and admins cannot reply back and forth on a ticket.
- **No file attachments** on tickets.
- **Admin accounts cannot be created through the UI** by design — registration always
  produces a `user`. Admins come from the seed script.
- **Chat context is capped** at the last 8 turns to control token cost.
- **AI answers can be wrong.** The assistant is grounded with a system prompt describing
  the real product rules, but it has no access to the user's actual ticket data.
- **Tests are manual.** Verification was done via the Postman collection and a PowerShell
  smoke-test script rather than an automated Jest/Vitest suite.
- **Render free tier cold starts** add 30–60 seconds to the first request after idling.

---

## License

Released for evaluation as part of a MERN stack machine test.
