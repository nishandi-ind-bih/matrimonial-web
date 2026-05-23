# Local Development Setup

## Prerequisites

| Tool | Version | Install |
|---|---|---|
| Node.js | 18 LTS or 20+ | [nvm](https://github.com/nvm-sh/nvm) or [nodejs.org](https://nodejs.org) |
| npm | 9+ | bundled with Node |
| Git | any | system package manager |

The backend must be running before the frontend can make real API calls. See
[matrimonial-backend/SETUP.md](../matrimonial-backend/SETUP.md) for backend setup.

---

## Step 1 — Clone and install

```bash
git clone <repo-url> matrimonial-web
cd matrimonial-web
npm install
```

---

## Step 2 — Environment file

The dev env file is already committed with safe defaults:

```
.env.development
  VITE_API_BASE_URL=http://localhost:8080
  VITE_APP_NAME=Saathi (Dev)
  VITE_APP_ENV=development
```

The Vite dev server proxies `/api` and `/ws` to `VITE_API_BASE_URL`, so the
browser always calls `localhost:5173` and never has CORS issues.

If you run the backend on a different port, create a local override
(gitignored):

```bash
# .env.development.local  — overrides .env.development on this machine only
VITE_API_BASE_URL=http://localhost:9090
```

---

## Step 3 — Start the backend

```bash
cd ../matrimonial-backend

# Start PostgreSQL + Redis
docker compose up -d

# Load env vars and run with dev profile
export $(grep -v '^#' .env | xargs)
SPRING_PROFILES_ACTIVE=dev ./mvnw spring-boot:run
```

Backend is ready when you see `Started MatrimonialApplication` in the logs.

---

## Step 4 — Start the frontend

```bash
cd matrimonial-web
npm run dev
```

Open **http://localhost:5173**

---

## Step 5 — Auth in development

The OAuth2 PKCE flow requires the OAuth provider (Google/Facebook) to redirect
back to a registered URI. For local development you have two options:

### Option A — Use the backend's test OTP mode (simplest)

Set `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` to Twilio **test** credentials
in the backend `.env`. OTP messages will be logged instead of sent, and any OTP
code is accepted.

### Option B — Register localhost redirect URIs

1. **Google:** [console.cloud.google.com](https://console.cloud.google.com) →
   APIs & Services → Credentials → your OAuth 2.0 client → add
   `http://localhost:8080/api/auth/oauth/callback/google` to Authorized redirect
   URIs.

2. **Facebook:** [developers.facebook.com](https://developers.facebook.com) →
   your app → Facebook Login → Valid OAuth Redirect URIs → add
   `http://localhost:8080/api/auth/oauth/callback/facebook`.

---

## Available scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start Vite dev server with HMR on `:5173` |
| `npm run build` | TypeScript check + production bundle → `dist/` |
| `npm run preview` | Serve the production bundle locally |
| `npm run lint` | Run ESLint |

---

## Project structure

```
src/
├── api/           Axios client + typed API functions per domain
├── store/         Zustand stores (auth token — in-memory only)
├── hooks/         Reusable React hooks (useAuth, useInfiniteSearch)
├── components/
│   ├── ui/        shadcn/ui primitives (Button, Input, Card…)
│   ├── layout/    AppShell, navigation
│   └── auth/      OAuthButton, OtpForm
├── pages/         Route-level components grouped by feature
├── router/        createBrowserRouter config + auth guards
├── lib/           cn(), validation schemas (Zod)
└── types/         Shared TypeScript interfaces
```

---

## Common issues

| Problem | Fix |
|---|---|
| `CORS error` on `/api` calls | Make sure `npm run dev` is running (not `preview`); the proxy is dev-only |
| Blank screen after login | Check the browser console — the backend may not be running |
| OTP never arrives | Use Twilio test credentials so OTP is logged to the backend console |
| `401 Unauthorized` on every request | Access token not set — re-login or check the OTP verify response |
| Port 5173 already in use | `npm run dev -- --port 5174` |
