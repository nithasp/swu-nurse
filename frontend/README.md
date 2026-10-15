# SWU Nurse — Frontend

Nuxt 3 / Vue 3 (Composition API) / TypeScript / Nuxt UI + TailwindCSS / Pinia / Chart.js client of
the Academic & Personnel Management System. The project overview, screenshots and backend flow are
in the [root README](../README.md).

## Setup

```bash
cp .env.example .env     # API_URL=http://localhost:4000/api/v1 (the backend in ../backend)
npm install
npm run dev              # http://localhost:3000
npm run build            # production build
```

## Demo entry

`middleware/auth.global.ts` signs a tab without a token in through `POST /auth/demo`
(`service/api/auth.ts → enterDemo()`) and sends it to the personnel dashboard, so the site opens
without a login. Logging out sets a per-tab flag (`utils/demo.ts`) that keeps the login page
visible until the tab is closed; the login page also offers a "Demo" button and a register dialog.
Every API call still carries the access token (`swuNurseAccessToken` cookie) exactly as before.

## Structure

```
pages/          routes (dashboards, personnel, research, academic services, reports, master data, history)
components/     dialogs, forms, tables, charts
service/api/    one module per API domain (fetchApi wrapper in utils/function.js)
stores/         Pinia profile store
middleware/     auth + demo entry
```
