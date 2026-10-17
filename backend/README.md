# SWU Nurse API

Express 5 + TypeScript + PostgreSQL backend for the Faculty of Nursing (SWU) academic & personnel
management system. It serves the Nuxt frontend in `../frontend` through a REST API under
`/api/v1` and the same data through GraphQL at `/graphql` (Altair client at `/altair`).

## Setup

Needs Node.js 22 or later and PostgreSQL (17 in the Docker setup below).

### 1. Install packages

```bash
npm install
```

### 2. Database

**Option A — Docker (recommended):**

```bash
docker compose up -d
```

Starts PostgreSQL 17 on `127.0.0.1:5434` and creates `swu_nurse_dev` (user `swu_user`, password
`swu_pass`). The port is published to this machine only.

**Option B — local PostgreSQL:**

```sql
CREATE USER swu_user WITH PASSWORD 'swu_pass';
CREATE DATABASE swu_nurse_dev OWNER swu_user;
```

### 3. Environment

Copy `.env.example` to `.env`. The server **refuses to start** when a required value is missing
or too short, so nothing silently falls back to an insecure default.

| Variable | Required | Notes |
| -------- | -------- | ----- |
| `ENV` | – | `dev` (default) or `production` |
| `DATABASE_URL` | one of | A full connection string (managed providers). Takes precedence over the `POSTGRES_*` values |
| `POSTGRES_HOST` / `PORT` / `DB` / `USER` / `PASSWORD` | one of | Used when there is no `DATABASE_URL` (`POSTGRES_PORT=5434` for the Docker setup) |
| `DATABASE_SSL` | – | `off` (local), `verify`, or `no-verify` for a provider with a self-signed certificate |
| `TOKEN_SECRET` | **yes** | 32+ characters. Signs access tokens |
| `PASSWORD_PEPPER` | **yes** | 32+ characters. Mixed into every password hash |
| `ACCESS_TOKEN_EXPIRY` | – | Default `12h`. Tokens are bound to a session row, so logout revokes them before expiry |
| `PORT` | – | Default 4000 (the Nuxt dev server uses 3000) |
| `ALLOWED_ORIGIN` | – | Comma-separated browser origins allowed to call the API. Default `http://localhost:3000` |
| `PUBLIC_URL` | – | Public base URL of the API, used to build file URLs for the local storage driver |
| `API_RATE_LIMIT` / `AUTH_RATE_LIMIT` | – | Requests per IP per 15 minutes (1000 / 30) |
| `UPLOAD_MAX_MB` | – | Upload size limit, default 20 |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | – | Admin account created by `npm run seed` |
| `DEMO_LOGIN_ENABLED` | – | Default `true`. `false` makes `POST /auth/demo` answer 404 |
| `DEMO_USERNAME` / `DEMO_PASSWORD` | – | The shared demo account created by `npm run seed` |
| `DEMO_READ_ONLY` | – | Default `false`. `true` rejects every write made with a demo session (code 40301) |
| `SELF_REGISTER_ENABLED` | – | Default `true`. `false` closes `POST /auth/register` |
| `STORAGE_DRIVER` | – | `local` (files under `./uploads`, served at `/uploads`) or `r2` |
| `R2_ACCOUNT_ID` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` / `R2_BUCKET` | with r2 | Cloudflare R2 credentials (Dashboard → R2 → Manage R2 API Tokens) |
| `R2_PUBLIC_URL` | – | Public bucket URL or custom domain. Left empty, files are served through 1-hour presigned URLs |
| `R2_KEY_PREFIX` | – | Key prefix inside the bucket, default `swu-nurse` |

Generate a secret or a pepper with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

### 4. Migrate and seed

```bash
npm run migrate:up   # creates the tables (migrations/sqls)
npm run seed         # loads the demo data (idempotent: clears the domain tables and reloads them)
# or both at once
npm run setup
```

The seed creates master data (prefixes, agencies, provinces, leave types, ...), six roles, 36
personnel with their full records, 45 researches, 32 articles, 15 textbooks, 38 academic service
projects and a usage history, and prints the accounts:

| Account | Username | Password | Notes |
| ------- | -------- | -------- | ----- |
| Admin | `admin@swu.ac.th` | `Admin@12345678` | Every menu |
| Demo | `demo@swu.ac.th` | `Demo@12345678` | What `POST /auth/demo` signs visitors in as (admin-level, read/write unless `DEMO_READ_ONLY=true`) |
| Staff | `<firstname>.<xx>@swu.ac.th`, e.g. `supaporn.sr@swu.ac.th` | `Swu@12345678` | Role depends on the person |
| First-login flow | `surasak.ho@swu.ac.th`, `worawut.on@swu.ac.th` | `Swu@12345678` | Asked to set a new password, then to pick a role |

### 5. Start the server

```bash
npm run dev                 # tsx watch, restarts on save
npm run build && npm start  # compiled
```

The API answers at `http://localhost:4000`:

| Path | What |
| ---- | ---- |
| `/api/v1/...` | REST API (see `openapi.yaml`, `/docs`) |
| `/docs` | Swagger UI |
| `/graphql` | GraphQL endpoint (POST, same Bearer token as REST) |
| `/altair` | Altair GraphQL client with a starter query |
| `/healthz` | Liveness (checks the database) |
| `/uploads/...` | Uploaded files when `STORAGE_DRIVER=local` |

### 6. Checks

```bash
npm run typecheck
npm run lint
npm run format:check
```

---

## How a request flows

```
Nuxt frontend ── Bearer token (cookie swuNurseAccessToken) ──▶ Express
                                                                │
   pino-http ▸ helmet ▸ cors ▸ json ▸ rate limit ▸ recordActivity
                                                                │
   routes/        URL + middleware chain per domain (verifyAuthToken, requirePermission, rejectDemoWrites)
   controllers/   parse the request (zod), call a service, wrap the answer in the envelope
   services/      business rules, transactions, file links, dashboards
   repositories/  parameterised SQL (pg)
                                                                │
                                                          PostgreSQL
```

Every answer is `{ code, message, responseObject }`; `code` 20000 means success and 40100 tells
the frontend to go back to the login page. Messages are written in Thai; a request with
`Accept-Language: en` (the frontend sends its UI language) gets them, and fixed labels such as menu
names, in English (`src/i18n`). Database content and Excel files stay as stored.

## Authentication

- `POST /auth/login` checks the bcrypt(HMAC-peppered) password, opens a **session row** and signs
  an HS256 JWT `{ userId, sid }` (`ACCESS_TOKEN_EXPIRY`, default 12 h). The frontend stores only
  this token.
- Every protected route verifies the signature **and** looks the session up, so `PUT /auth/logout`,
  a disabled account, a password reset or a deleted personnel record revoke access at once.
- A user can hold several roles and picks one at login (`PUT /account/role`); the selected role's
  permissions decide which menus (`GET /account/permission`) and routes they may use.
  `requirePermission` reads the role from the database on every request.
- First login: an account created from the personnel form starts with `first_time_pass = false`;
  the login answer carries `setFirstTimePass: false` and the frontend asks for a new password
  (`POST /account/setFirstTime`) before the role dialog.

### Demo entry

`POST /auth/demo` signs a visitor in as the account named by `DEMO_USERNAME` without a password
and answers the same payload as a normal login. The frontend calls it automatically whenever a
tab has no token, so recruiters land on the dashboard directly; after a logout the login page
stays until the tab is closed. `DEMO_READ_ONLY=true` turns the demo into a read-only tour.

## Data model

- **Accounts & roles**: `users`, `roles`, `permissions` (the sidebar tree), `role_permissions`,
  `user_roles`, `sessions`.
- **Personnel** (`personnelId` = `users.id`): `personnel_info` (registration fields), `personnel_history`,
  `personnel_current_address`, `personnel_emergency_contacts`, and the sub-lists
  `personnel_addresses`, `personnel_currencies` (rate holdings), `personnel_educations`,
  `personnel_education_additionals` + `_progress`, `personnel_contracts`, `personnel_leaves`,
  `personnel_trainings`.
- **Research works**: `researches`, `articles`, `textbooks`, shared `work_members` (members and experts).
- **Academic services**: `academic_services` (income / government budget / registration-fee projects).
- **Master data**: one `master_data` table keyed by `type` (prefix, agency, province → district →
  subdistrict, leave types, funding sources, years, ...). Budget sources are seeded as ids 1–3
  because the academic form keys on them.
- **Files**: `files` (storage key + URL) and `entity_files` linking up to three files to a record.
- **History**: `activity_logs`, written after the response is sent.

## File storage (Cloudflare R2)

`POST /fileupload` (multipart `file`) stores the object through the configured driver and answers
`{ fileId, filename, url }`. Records reference files by id (`files: [{ fileId, add, delete }]`);
detaching a file deletes the object.

- `STORAGE_DRIVER=local` writes under `./uploads` and serves them at `/uploads/...` — good for
  development, no credentials needed.
- `STORAGE_DRIVER=r2` uses the S3 API against `https://<R2_ACCOUNT_ID>.r2.cloudflarestorage.com`
  with `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY`. Objects land in `R2_BUCKET` under
  `R2_KEY_PREFIX/<folder>/<date>/<uuid>-<name>`. With `R2_PUBLIC_URL` set (a public bucket or a
  custom domain) the stored URL is public; otherwise the API hands out presigned URLs that expire
  after an hour.

## GraphQL

`POST /graphql` exposes the same services: `me`, `permissionMenu`, `roles`, `masterData(type)`,
`personnelList`, `personnel(id)`, `researches` / `articles` / `textbooks` and their details,
`academicServices`, `history`, the dashboards, and mutations for login/demo login/logout, master
data, roles, researches and academic services. Open `/altair`, run the `demoLogin` mutation, put
the token in the headers panel as `Authorization: Bearer <token>` and run the starter query.

## Excel

Every list has `GET .../export` (the filtered rows as .xlsx), the CRUD screens have
`GET .../template` and `POST .../import` (`{ fileId }` of an uploaded template), and every
dashboard has an `/export` variant. Imports resolve master data by name and report the rows they
skipped.

## Code layout

```
migrations/      db-migrate wrappers + SQL (one file per domain)
src/
  app.ts         middleware chain, /docs, /altair, /graphql, /api/v1
  server.ts      listen, daily cleanup, graceful shutdown
  config.ts      environment, validated at startup (zod)
  constants/     permission tree, master-data types, Excel templates
  i18n/          English for API messages and fixed labels (Accept-Language: en)
  controllers/   request parsing + envelope
  services/      auth, account, roles, personnel, works, academic, dashboards, reports, files, Excel, import
  repositories/  SQL per table group (generic sub-resource repository for the personnel sub-lists)
  middleware/    auth (JWT + session + permissions), activity log, errors, rate limit, upload
  graphql/       SDL, resolvers, Altair setup
  storage/       local disk and Cloudflare R2 drivers
  scripts/       seed.ts and its data
```
