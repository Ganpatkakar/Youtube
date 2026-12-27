# Full-Stack BFF + React Monorepo

A single-entry **Backend-for-Frontend (BFF)** architecture using **Express 5** (TypeScript) and a **React** (TypeScript + Vite) client.

* **Development:** Vite serves the React client on `http://localhost:5173` with Hot Module Replacement (HMR) and proxies `/api` and `/auth` requests to the BFF on `http://localhost:3000`.
* **Production:** The Express BFF serves the entire application from `http://localhost:3000`—handling Google OAuth, session cookies, data massaging APIs, static React bundles, and SPA fallback routing.

---

## 1. Project Structure

```text
app/
├── package.json              # Root orchestrator (dev, build, start)
├── README.md
├── bff/                      # Express 5 + TypeScript BFF
│   ├── .env                  # Secrets & OAuth config (never commit)
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts          # Server entry, middleware, static & SPA routing
│       ├── types/
│       │   └── session.d.ts  # express-session TypeScript augmentation
│       ├── middleware/
│       │   └── requireAuth.ts
│       └── routes/
│           ├── auth.ts       # Google OAuth flow (/auth/google, callback, logout)
│           └── api.ts        # Session check (/api/me) & data massaging
└── client/                   # React + TypeScript + Vite SPA
    ├── package.json
    ├── vite.config.ts        # Dev proxy (/api, /auth -> :3000)
    ├── index.html
    └── src/
        ├── App.tsx           # React Router routes
        ├── auth/
        │   └── AuthContext.tsx
        ├── components/
        │   └── ProtectedRoute.tsx
        └── pages/
            ├── LoginPage.tsx
            └── DashboardPage.tsx
```

---

## 2. Prerequisites

* **Node.js** 20+ (22+ recommended for native `--env-file` support)
* **npm** 9+
* **Google Cloud Console** OAuth 2.0 Client ID (Web application)

### Google OAuth Configuration
In **Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client ID**:
* Add **Authorized redirect URI**:
  * Local dev: `http://localhost:3000/auth/google/callback`
  * Production: `https://<your-domain>/auth/google/callback`

---

## 3. Initial Setup

### Root `package.json`
```json
{
  "name": "app-monorepo",
  "private": true,
  "scripts": {
    "build:client": "npm --prefix client run build",
    "build:bff": "npm --prefix bff run build",
    "build": "npm run build:client && npm run build:bff",
    "dev": "concurrently -n BFF,CLIENT \"npm --prefix bff run dev\" \"npm --prefix client run dev\"",
    "start": "npm run build && npm --prefix bff run start"
  },
  "devDependencies": {
    "concurrently": "^9.0.0"
  }
}
```

### Install Dependencies
From the root `/app` folder:

```bash
# Root dev orchestrator
npm install

# BFF dependencies
npm --prefix bff install express express-session google-auth-library
npm --prefix bff install -D typescript tsx @types/express @types/express-session @types/node

# Client dependencies
npm --prefix client install
npm --prefix client install react-router
```

---

## 4. BFF Configuration (`/bff`)

### Environment Variables (`bff/.env`)
```env
PORT=3000
NODE_ENV=development
SESSION_SECRET=replace-with-a-long-random-secret
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
APP_REDIRECT_AFTER_LOGIN=/dashboard
```

### CommonJS vs. ESM Alignment
To prevent `TS1470: The 'import.meta' meta-property is not allowed` errors, keep `bff/package.json`, `bff/tsconfig.json`, and `bff/src/index.ts` aligned:

| Setting | Option A: ESM (Recommended) | Option B: CommonJS |
| :--- | :--- | :--- |
| `bff/package.json` | `"type": "module"` | `"type": "commonjs"` (or omitted) |
| `bff/tsconfig.json` | `"module": "nodenext"`, `"moduleResolution": "nodenext"` | `"module": "commonjs"`, `"moduleResolution": "node"` |
| `__dirname` in `index.ts` | Derive via `fileURLToPath(import.meta.url)` | Use built-in global `__dirname` directly |

### Route Order Contract (`bff/src/index.ts`)
Middleware and routes **must** be registered in this exact order:
1. Core middleware (`express.json()`, `express-session` with `httpOnly: true`, `sameSite: 'lax'`)
2. Auth routes (`/auth`)
3. API routes (`/api`)
4. Explicit JSON `404` guard for unmatched `/api` and `/auth` paths
5. Static React assets (`express.static` pointing to `../../client/dist`)
6. Express 5 SPA catch-all fallback (`/{*splat}`) serving `index.html` when it exists; otherwise it returns a clear 404 so dev mode doesn't throw `ENOENT` when `client/dist` isn't built
7. Centralized error handler

---

## 5. Client Configuration (`/client`)

### Vite Dev Proxy (`client/vite.config.ts`)
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:3000', changeOrigin: true },
      '/auth': { target: 'http://localhost:3000', changeOrigin: true },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
```

### Auth Flow
1. User clicks **Continue with Google** → triggers a full browser navigation (`window.location.href = '/auth/google'`), **not** `fetch()`.
2. BFF redirects to Google OAuth consent screen with a CSRF `state` token.
3. Google redirects back to `/auth/google/callback?code=...&state=...`.
4. BFF exchanges the code, verifies the `id_token`, stores the user profile in the server-side session (`HttpOnly` cookie), and redirects to `/dashboard`.
5. React calls `GET /api/me` on mount (`credentials: 'include'`) to hydrate `AuthContext`.
6. Logout calls `POST /auth/logout` to destroy the server session and clear the cookie.

---

## 6. Running the Application

| Mode | Command (from `/app`) | URL to Open | Notes |
| :--- | :--- | :--- | :--- |
| **Development** | `npm run dev` | `http://localhost:5173` | Starts BFF (`:3000`) + Vite HMR (`:5173`) concurrently. Vite serves from memory; `client/dist` is not created. |
| **Build Only** | `npm run build` | — | Compiles `client/dist` and `bff/dist`. |
| **Production** | `npm start` | `http://localhost:3000` | Builds both apps and starts the BFF serving everything on one origin. |

---

## 7. Troubleshooting

* **`npm error No workspaces found: --workspace=bff`**
  Ensure you are running commands from the root `/app` folder with `"workspaces": ["bff", "client"]` in the root `package.json`, or use `npm --prefix bff <cmd>` instead.
* **`TS1470: 'import.meta' is not allowed in CommonJS`**
  Check effective config with `npx tsc -p bff/tsconfig.json --showConfig`. Either switch `bff` to ESM (`"type": "module"` + `"module": "nodenext"`) or remove `import.meta.url` and use global `__dirname`.
* **`ENOENT: .../client/dist/index.html` on `:3000`**
  During `npm run dev`, open **`http://localhost:5173`** instead of `:3000`. If you want to serve from `:3000`, run `npm --prefix client run build` first.

---

## 8. Production Checklist

* Replace the default in-memory `express-session` store with Redis (`connect-redis`) or Postgres.
* Enable `app.set('trust proxy', 1)` when running behind Nginx, an ALB, or Cloud Run so `secure: true` cookies work over HTTPS.
* Add `helmet` for security headers and `express-rate-limit` on `/auth` routes.
* Update `GOOGLE_CALLBACK_URL` to your production HTTPS URL and register it in Google Cloud Console.