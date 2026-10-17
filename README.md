# Academic & Personnel Management System (SWU Nurse)

Full-stack management system for the Faculty of Nursing, Srinakharinwirot University: personnel
records, research output, academic service projects, reporting dashboards and role-based access.

<p align="center">
  <a href="screenshots/login.png" target="_blank">
    <img src="screenshots/login.png" width="48%" alt="Login page" />
  </a>
  <a href="screenshots/dashboard.png" target="_blank">
    <img src="screenshots/dashboard.png" width="48%" alt="Personnel dashboard" />
  </a>
</p>

**Demo:** opening the site signs you in automatically as a demo account and lands on the personnel
dashboard, so every menu can be explored without credentials. Log out to reach the normal login
page (register or sign in with the seeded accounts); a new tab enters the demo again.

---

## Stack

| Layer | Tech |
| ----- | ---- |
| Frontend (`frontend/`) | Nuxt 3, Vue 3 Composition API, TypeScript, Nuxt UI + TailwindCSS, Pinia, Chart.js, @nuxtjs/i18n |
| Backend (`backend/`) | Node.js 22, Express 5, TypeScript, PostgreSQL 17, JWT, zod, pino |
| APIs | REST under `/api/v1` (Swagger UI at `/docs`) + GraphQL at `/graphql` (Altair client at `/altair`) |
| Files | Cloudflare R2 Object Storage through the S3 API (local-disk driver for development) |
| Data | db-migrate SQL migrations, `npm run seed` loads a complete Thai demo dataset |

## Features

- **Dashboards**: personnel by agency / education level / academic position, research output per
  year, per lecturer and per field, internal vs external funding, academic-service budgets and
  project counts; every chart has an Excel export and print view.
- **Personnel**: registration data, personal history, addresses, emergency contacts, rate holdings,
  education, further education with progress reports, training, contracts, leave, CV upload,
  Excel import/export.
- **Research**: researches, research/academic articles and textbooks with internal/external
  authors, co-authors, experts, journal database levels and attached files.
- **Academic services**: income, government-budget and registration-fee projects with rounds,
  targets, budgets and satisfaction scores.
- **Reports**: leave, training statistics per year, projects integrated with teaching/research.
- **Administration**: roles with menu-level permissions, 18 master-data lists, usage history.
- **Thai / English**: a TH/EN switch in the header and on the login page covers every screen, dialog,
  chart and API message; the choice is remembered per browser.

## Backend flow

```
Browser (Nuxt)
  │  cookie swuNurseAccessToken → Authorization: Bearer <JWT>
  ▼
Express /api/v1 ──▶ verifyAuthToken ──▶ requirePermission ──▶ controller ──▶ service ──▶ repository ──▶ PostgreSQL
  │   (JWT signature + session row)   (menu codes of the        (zod)        (rules, tx)   (SQL)
  │                                    selected role)
  ├──▶ /graphql  same services behind the same token
  ├──▶ /fileupload ──▶ storage driver (Cloudflare R2 or ./uploads) ──▶ files + entity_files
  └──▶ recordActivity ──▶ activity_logs (usage history), written after the response
```

1. **Login** – `POST /auth/login` (or `POST /auth/demo`) verifies the peppered bcrypt hash, opens a
   session row and returns `{ token, profile, roles, setFirstTimePass }`. First-time accounts must
   set a password; multi-role accounts pick the role to act as.
2. **Every request** – the token's session must still exist, so logout, a disabled account or a
   password reset cut access at once. The selected role's permissions decide the menus
   (`GET /account/permission`) and gate each route group.
3. **Answer** – every route uses the envelope `{ code: 20000, message, responseObject }`; `40100`
   sends the frontend back to the login page.

## Run it locally

```bash
# 1. database + API
cd backend
docker compose up -d            # PostgreSQL 17 on 127.0.0.1:5434
cp .env.example .env            # fill TOKEN_SECRET and PASSWORD_PEPPER (32+ chars)
npm install
npm run setup                   # migrations + demo data
npm run dev                     # http://localhost:4000  (/docs, /altair)

# 2. frontend
cd ../frontend
cp .env.example .env            # API_URL=http://localhost:4000/api/v1
npm install
npm run dev                     # http://localhost:3000
```

Seeded accounts (also printed by the seed):

| Account | Username | Password |
| ------- | -------- | -------- |
| Admin | `admin@swu.ac.th` | `Admin@12345678` |
| Demo (auto login) | `demo@swu.ac.th` | `Demo@12345678` |
| Staff | e.g. `supaporn.sr@swu.ac.th` | `Swu@12345678` |
| First-login flow | `surasak.ho@swu.ac.th` | `Swu@12345678` |

Set `DEMO_READ_ONLY=true` in `backend/.env` to make the demo a read-only tour. Details of every
variable, the data model and the R2 setup are in [`backend/README.md`](backend/README.md).
