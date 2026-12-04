# Deploy AskTheRepo — Vercel + Render + Supabase

Stack:

| Layer | Host |
|-------|------|
| Frontend (Next.js) | [Vercel](https://vercel.com) |
| API (Spring Boot) | [Render](https://render.com) |
| Database (Postgres + pgvector) | [Supabase](https://supabase.com) |

---

## 0. Prerequisites

- Repo pushed to GitHub
- Accounts on Supabase, Render, Vercel
- GitHub OAuth App (you’ll create/update for production URLs)
- Gemini API key

---

## 1. Supabase (database)

1. Create a project → wait until it’s ready  
2. **SQL Editor** → run:

```sql
create extension if not exists vector;
```

3. **Project Settings → Database** → copy connection info:

| Env var | Value |
|---------|--------|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://db.<PROJECT_REF>.supabase.co:5432/postgres?sslmode=require` |
| `SPRING_DATASOURCE_USERNAME` | `postgres` |
| `SPRING_DATASOURCE_PASSWORD` | database password from Supabase |

Use the **direct** connection (port `5432`), not the pooler, unless you know you need transaction pooling.

---

## 2. Render (API)

### Option A — Blueprint

1. Render Dashboard → **New → Blueprint**  
2. Connect this GitHub repo  
3. It reads `render.yaml` and creates `asktherepo-api`  
4. Fill in the secret env vars (see table below)

### Option B — Manual Web Service

1. **New → Web Service** → this repo  
2. Root directory: leave empty  
3. Runtime: **Docker**  
4. Dockerfile path: `./Dockerfile` (repo root)  
5. Docker context: `.` (repo root)  
6. Health check path: `/actuator/health`  

If you previously pointed at `backend/Dockerfile` without context `backend`, the build fails with `"/src": not found`. Use the **root** `Dockerfile` instead.

### Env vars on Render

| Key | Example / notes |
|-----|-----------------|
| `GITHUB_CLIENT_ID` | from GitHub OAuth App |
| `GITHUB_CLIENT_SECRET` | from GitHub OAuth App |
| `GEMINI_API_KEY` | Google AI Studio |
| `SPRING_DATASOURCE_URL` | Supabase JDBC URL above |
| `SPRING_DATASOURCE_USERNAME` | `postgres` |
| `SPRING_DATASOURCE_PASSWORD` | Supabase DB password |
| `APP_FRONTEND_URL` | `https://YOUR-APP.vercel.app` (set after Vercel, or update later) |
| `APP_CORS_ALLOWED_ORIGINS` | same as `APP_FRONTEND_URL` |
| `APP_COOKIE_SAME_SITE` | `none` |
| `APP_COOKIE_SECURE` | `true` |
| `TOKEN_ENCRYPTOR_PASSWORD` | long random string |
| `TOKEN_ENCRYPTOR_SALT` | even-length hex, e.g. `61736b7468657265706f64657673616c74` |

After deploy, note your API URL, e.g. `https://asktherepo-api.onrender.com`.

Free Render services sleep when idle — first request after sleep can take ~30–60s.

---

## 3. GitHub OAuth App (production)

[GitHub → Developer settings → OAuth Apps](https://github.com/settings/developers)

| Field | Value |
|-------|--------|
| Homepage URL | `https://YOUR-APP.vercel.app` |
| Authorization callback URL | `https://asktherepo-api.onrender.com/login/oauth2/code/github` |

Use the **Render API host** in the callback (not Vercel).

You can keep a separate OAuth App for localhost vs production.

---

## 4. Vercel (frontend)

1. **Import** the GitHub repo  
2. **Root Directory:** `client`  
3. Framework: Next.js (auto)  
4. Env var:

| Key | Value |
|-----|--------|
| `NEXT_PUBLIC_API_BASE_URL` | `https://asktherepo-api.onrender.com` |

5. Deploy → copy the Vercel URL  
6. Go back to **Render** and set:

```text
APP_FRONTEND_URL=https://YOUR-APP.vercel.app
APP_CORS_ALLOWED_ORIGINS=https://YOUR-APP.vercel.app
```

7. Update the GitHub OAuth **Homepage URL** to that Vercel URL  
8. Redeploy / restart the Render service after env changes

---

## 5. Smoke test

1. Open the Vercel URL  
2. **Continue with GitHub** → should return to `/dashboard`  
3. Sync repos → Index one → wait for **Ready**  
4. Open chat and ask a question  

If login loops or `/api/auth/me` is 401:

- Confirm `APP_COOKIE_SAME_SITE=none` and `APP_COOKIE_SECURE=true`  
- Confirm CORS origin matches the Vercel URL exactly (no trailing slash)  
- Confirm OAuth callback points at the **Render** host  

---

## Local vs production cookies

| | Local | Production |
|-|-------|------------|
| Frontend | `localhost:3000` | Vercel |
| API | `localhost:8080` | Render |
| `APP_COOKIE_SAME_SITE` | `lax` (default) | `none` |
| `APP_COOKIE_SECURE` | `false` (default) | `true` |

Cross-site cookies (Vercel → Render) require `SameSite=None; Secure`.
