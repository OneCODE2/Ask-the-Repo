# AskTheRepo — local setup

Want it live on **Vercel + Render + Supabase**? See **[DEPLOY.md](./DEPLOY.md)**.

## Prerequisites

| Tool | Version |
|------|---------|
| **Docker** | For Postgres + pgvector |
| **Java** | 21 |
| **Node.js** | 18+ (20+ recommended) |

## 1. Start the database

From the repo root:

```bash
docker compose up -d
```

This starts Postgres on **localhost:5433**, database `asktherepo`, user/password `postgres` / `postgres`.

## 2. Credentials you need (you create these)

Nothing ships with this repo except dev defaults for the DB. You must supply:

### Required

| Credential | Where to get it | Used for |
|------------|-----------------|----------|
| **`GITHUB_CLIENT_ID`** | [GitHub → Settings → Developer settings → OAuth Apps](https://github.com/settings/developers) → **New OAuth App** | Sign in, list/index repos |
| **`GITHUB_CLIENT_SECRET`** | Same OAuth app page (generate client secret) | Sign in |
| **`GEMINI_API_KEY`** | [Google AI Studio](https://aistudio.google.com/apikey) | Embeddings (`gemini-embedding-001`) + chat (`gemini-3.5-flash-lite`) |

### GitHub OAuth app settings

When you create the OAuth app:

- **Application name:** anything (e.g. `AskTheRepo Local`)
- **Homepage URL:** `http://localhost:3000`
- **Authorization callback URL:** `http://localhost:8080/login/oauth2/code/github`

Copy **Client ID** and **Client secret** into your environment (see below).

### Optional (recommended for anything beyond a throwaway dev machine)

| Variable | Default in `application.yml` | Purpose |
|----------|--------------------------------|---------|
| `TOKEN_ENCRYPTOR_PASSWORD` | `dev-only-change-me-in-production` | Encrypts stored GitHub tokens in DB |
| `TOKEN_ENCRYPTOR_SALT` | hex string (even length) | Must be hex, e.g. `61736b7468657265706f64657673616c74` |

### Optional (client)

| Variable | Default | Purpose |
|----------|---------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:8080` | Only set if the API is not on port 8080 |

## 3. Configure the backend

Export env vars in the terminal where you run the backend:

```bash
export GITHUB_CLIENT_ID="your_github_client_id"
export GITHUB_CLIENT_SECRET="your_github_client_secret"
export GEMINI_API_KEY="your-gemini-api-key"

# optional
export TOKEN_ENCRYPTOR_PASSWORD="pick-a-long-random-string"
export TOKEN_ENCRYPTOR_SALT="pick-another-random-string"
```

Or copy `backend/.env.example` and load it with your shell / IDE.

Run the API:

```bash
cd backend
chmod +x mvnw   # once
./mvnw spring-boot:run
```

API: **http://localhost:8080**

## 4. Configure and run the frontend

```bash
cd client
npm install
cp .env.local.example .env.local   # optional; defaults work for localhost
npm run dev
```

App: **http://localhost:3000**

## 5. First use

1. Open `http://localhost:3000`
2. **Continue with GitHub** → approve OAuth (includes `repo` scope for indexing)
3. **Dashboard** → **Sync** repos → **Index** a repo → wait until **Ready**
4. **Chat** with that repo (needs Gemini key)

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Backend fails on `testCompile` / Lombok | `./mvnw -Dmaven.test.skip=true spring-boot:run` |
| `Failed to configure a DataSource` | Start Docker: `docker compose up -d` |
| GitHub sign-in fails | Callback URL must be exactly `http://localhost:8080/login/oauth2/code/github` |
| Index/chat fails | Check `GEMINI_API_KEY` at Google AI Studio |
| CORS / session errors | Keep frontend on `3000` and `app.cors.allowed-origins` / `app.frontend-url` in sync |

## What you do **not** need to type in the UI

There is no admin password in the app. Login is **GitHub OAuth** only. Postgres credentials are fixed in `docker-compose.yml` for local dev (`postgres` / `postgres`).