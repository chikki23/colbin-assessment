# Colbin – Recruitment Prototype

A minimal, secure full-stack prototype for a recruitment platform:

- **Register** users  
- **Login** with **JWT** (stored in **HttpOnly cookie**)  
- **Profile** page (fetch + update basic details)

This repo is intentionally small so reviewers can run it quickly and assess design decisions.

---

## Tech Stack

**Backend**
- Node.js, Express, TypeScript
- Prisma ORM + PostgreSQL (Neon recommended)
- Zod (validation), bcrypt (password hashing), Helmet (security), CORS, rate limiting
- JWT in HttpOnly cookies

**Frontend**
- React (Vite + TypeScript)
- Axios for API calls (`withCredentials: true`)

---

## Monorepo Structure

```
.
├─ backend/                 # Express + Prisma API
│  ├─ prisma/               # Prisma schema & migrations
│  ├─ src/                  # TS source (routes, controllers, middleware)
│  ├─ .env.example          # Sample env vars (no secrets)
│  └─ README.md
├─ frontend/                # Vite + React client
│  ├─ src/
│  └─ README.md
└─ README.md                # ← you are here
```

---

## Quick Start (Local)

> Works on Windows (PowerShell), macOS, and Linux.

### 0) Requirements
- **Node.js ≥ 18.19** (`node -v`)
- **npm** (comes with Node)
- A **PostgreSQL** database (Neon recommended — free tier works)

### 1) Backend – Configure Environment

Create `backend/.env` from the template below.  
Replace the placeholders with your actual credentials.

```dotenv
# --- server ---
PORT=4000
NODE_ENV=development

# long random string
JWT_SECRET=replace-with-a-long-random-string

COOKIE_NAME=colbin_access
COOKIE_DOMAIN=localhost
# if deploying, set to your real frontend URL
CORS_ORIGIN=http://localhost:5173

# --- Prisma + Neon ---
# Pooler URL for runtime
DATABASE_URL=postgresql://USER:PASSWORD@YOUR-POOLER-HOST/neondb?sslmode=require&pgbouncer=true&connection_limit=1

# Non-pooler URL for migrations (host WITHOUT "-pooler")
DIRECT_URL=postgresql://USER:PASSWORD@YOUR-NONPOOLER-HOST/neondb?sslmode=require
```

> **Neon tip:** The dashboard shows both endpoints. Use **pooler** for `DATABASE_URL` and **non-pooler** for `DIRECT_URL`.  
> If your password has special characters, **URL-encode** them or copy Neon’s “Prisma” connection string.

### 2) Backend – Install & Migrate

```bash
cd backend
npm i
npx prisma generate
npx prisma migrate dev -n init
```

Start the API (uses `tsx` for smooth ESM dev):

```bash
npm run dev
```

You should see: `API running on http://localhost:4000`

### 3) Frontend – Install & Run

Open a new terminal:

```bash
cd frontend
npm i
npm run dev
```

Open the printed URL (usually `http://localhost:5173`).

---

## How to Use (Happy Path)

1. **Register** using the UI (or curl below).  
2. You’re automatically logged in (JWT set as **HttpOnly** cookie).  
3. Go to **Profile** → it fetches `/api/users/me`.  
4. Update your **name** and **bio**, click **Save**.  
5. Click **Logout** to clear the cookie.

---

## API (Summary)

Base URL: `http://localhost:4000/api`

| Method | Path             | Auth | Body                          | Notes                     |
|-------:|------------------|------|-------------------------------|---------------------------|
|  POST  | `/auth/register` | No   | `{ email, password, name? }`  | Sets HttpOnly cookie      |
|  POST  | `/auth/login`    | No   | `{ email, password }`         | Sets HttpOnly cookie      |
|  POST  | `/auth/logout`   | Yes  | –                             | Clears cookie             |
|   GET  | `/users/me`      | Yes  | –                             | Current user profile      |
|   PUT  | `/users/me`      | Yes  | `{ name?, bio? }`             | Update own profile fields |

Minimal **OpenAPI** spec lives at `backend/openapi.yaml`.

### Curl Smoke Tests

```bash
# Register (saves cookie to cookie.txt)
curl -i -c cookie.txt -H "Content-Type: application/json" \
  -d '{"email":"a@b.com","password":"password123","name":"Alice"}' \
  http://localhost:4000/api/auth/register

# Get profile using cookie
curl -b cookie.txt http://localhost:4000/api/users/me

# Update profile
curl -i -b cookie.txt -H "Content-Type: application/json" \
  -X PUT -d '{"bio":"Building with Colbin!"}' \
  http://localhost:4000/api/users/me

# Logout
curl -i -b cookie.txt -X POST http://localhost:4000/api/auth/logout
```

---

## Architecture & Decisions (Evaluator Notes)

- **Layered API**: routes → controllers → (Prisma) → DB. Errors terminate centrally.
- **Validation**: Zod at the edges; invalid bodies get **400** with a clear message.
- **Auth**: short-lived **JWT** (1h) stored in **HttpOnly cookie** (`SameSite=Lax`; `secure` in prod). Mitigates XSS token theft.
- **Security**: Helmet, bcrypt(12), CORS allow-list, basic rate-limit on auth routes.
- **Error model**: JSON envelope `{ "error": { "message": "…" } }` with standard codes:
  - 400 validation, 401 unauthorized, 404 not found, 409 conflict (duplicate email), 500 fallback.
- **Frontend**: minimal React pages; Axios with `withCredentials:true` so cookies flow automatically.

---

## Common Issues & Fixes

### 1) Prisma: `A datasource must not use env() in the provider`
**Cause:** `provider = env("DB_PROVIDER")` in `schema.prisma`.  
**Fix:** Use a literal:
```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

### 2) Multiple `DATABASE_URL` lines / wrong params
**Symptom:** migrate errors or connects to the wrong DB.  
**Fix:** keep **exactly one** `DATABASE_URL` (pooler) and **one** `DIRECT_URL` (non-pooler). Remove `channel_binding=require`.

### 3) `JWT_SECRET missing`
**Cause:** `.env` not loaded.  
**Fix A (preferred):** dev script uses `tsx -r dotenv/config`.  
**Fix B:** import dotenv in code: `import 'dotenv/config'` at the top of `backend/src/env.ts`.

### 4) ESM error: `Must use import to load ES Module`
**Fix:** dev server uses **`tsx`** which supports ESM out-of-the-box (already configured).  
If you prefer CommonJS, switch tsconfig/module + scripts, but `tsx` is simpler.

### 5) CORS / cookie not set
- Ensure `CORS_ORIGIN` in **backend/.env** matches your frontend origin exactly.
- Frontend Axios has `withCredentials:true`.
- In production, set `NODE_ENV=production` and `COOKIE_DOMAIN` to your real domain (cookies become `secure: true`).

---

## Scaling & Improvements (Future Work)

- **Auth**: refresh tokens (rotation + revocation), optional MFA, password reset flow.
- **DB**: managed Postgres; add indices; DB migrations in CI; seed scripts.
- **Observability**: structured logging (pino), request IDs, metrics (Prometheus), tracing (OpenTelemetry).
- **Security**: strict CSP via Helmet, secret manager (no raw .env), IP throttling per identity as well as per IP.
- **Frontend**: route guards, form validation (React Hook Form + Zod), toasts, improved UI components.
- **Infra**: Dockerfiles, GitHub Actions (lint/test/build), deploy to Render/Railway/Fly; frontend to Vercel/Netlify.

---

## Deploying (Optional)

If you deploy:

1. **Backend**
   - Set env vars on your host: `NODE_ENV=production`, `JWT_SECRET`, `COOKIE_DOMAIN=yourdomain.com`, `CORS_ORIGIN=https://your-frontend.app`, and your Neon URLs.
   - Run:
     ```bash
     npm ci
     npx prisma migrate deploy
     npm run build
     npm run start
     ```

2. **Frontend**
   - Set the API base in `frontend/src/api.ts` to your backend URL.
   - `npm run build` and deploy `dist/` to Vercel/Netlify.

---

## Screenshots / Demo (Optional)

Include 2–3 screenshots:
- Register success  
- Profile loaded  
- Profile updated  

Or record a 2–3 minute Loom covering **Architecture**, **Auth & Security**, **Error Handling**, and **Scaling**.

---

## License

MIT (or your choice).

---

## Maintainer

- **Kundan Kumar** — Full-Stack/AI Engineer  
  Email: Codekundan01@gmail.com  
  GitHub: *your-github-username*

---

### One-Command Sanity Check (what the reviewer will do)

```bash
# backend
cd backend && cp .env.example .env && \
# (edit .env for real DATABASE_URL/DIRECT_URL if needed) \
npm i && npx prisma generate && npx prisma migrate dev -n init && npm run dev

# frontend (new terminal)
cd frontend && npm i && npm run dev
```

If they can register, login, see `/users/me`, update bio, and logout — the assignment is complete.
