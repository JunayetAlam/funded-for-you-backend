# Funded For You — Backend API

REST API and content platform behind **Funded For You**, a comparison site for proprietary trading firms (Forex and Futures). The service owns all firm data, user accounts and editorial content that the frontend renders.

## What it does

| Domain               | Responsibility                                                          |
| -------------------- | ----------------------------------------------------------------------- |
| Prop firms           | Firm profiles, logos, ordering, announcements                            |
| Challenges           | Evaluation programs offered by each firm                                 |
| Spreads              | Symbols and per-firm symbol values used in spread comparison tables      |
| Offers & best sellers| Exclusive offers and promoted firm listings                              |
| Reference data       | Brokers, trading platforms, payment methods                              |
| Editorial            | High impact news, FAQs, newsletter, contact-us submissions               |
| Accounts             | Signup, email verification, login, password reset, profiles, onboarding survey |

Access control uses JWT access/refresh tokens with two levels: any logged-in user, and `SUPER_ADMIN` for administrative writes.

## Tech stack

- **Runtime:** Node.js, TypeScript 5.9 (CommonJS)
- **Framework:** Express 5
- **Database:** PostgreSQL via Prisma 6 (multi-file schema)
- **Validation:** Zod — both request bodies and environment variables
- **Auth:** `jsonwebtoken` + cookies, `bcrypt` password hashing
- **Email:** Nodemailer with React Email templates
- **Uploads:** Multer to DigitalOcean Spaces (`@aws-sdk/client-s3`)
- **Security:** Helmet, CORS allowlist, `express-rate-limit`
- **i18n:** i18next middleware

## Project structure

```
funded-for-you-backend/
├── docker-compose.yml         # Local PostgreSQL 18 (host port 3500)
├── prisma/
│   └── schema/                # Split Prisma schema files (Firm, User, ...)
├── prisma.config.ts
├── public/assets/             # Static files served at /public
├── scripts/gn-route.ts        # Scaffolds a new feature module
└── src/
    ├── server.ts              # Boot: connect DB, seed super admin, listen
    ├── app.ts                 # Express app: middleware, CORS, /api/v1 mount
    ├── routes.ts              # Registers every feature module route
    ├── env.ts                 # Zod-validated environment (fails fast)
    ├── app/                   # Feature modules
    │   ├── auth/  users/  firm/  challenge/  spread/
    │   ├── offer/ best-seller/ announcements/ news/
    │   ├── broker/ platform/ payment-method/
    │   └── faq/ contact-us/ news-letter/
    ├── middlewares/           # attachUser, authorize, error, rateLimiter, i18next
    ├── lib/                   # db client, email, uploadFileToStorage
    ├── helpers/               # error classes, Prisma query helpers
    ├── emails/                # React Email templates
    └── constants/ types/ utils/ hooks/ locales/
```

Each module under `src/app/` follows the same shape: `*.route.ts`, `*.controller.ts`, `*.service.ts`, `*.validation.ts`.

## API overview

All endpoints are mounted under `/api/v1`. `GET /` is a health check that returns `Server running` and the configured server URL.

| Prefix              | Highlights                                                                    |
| ------------------- | ----------------------------------------------------------------------------- |
| `/auth`             | signup, login, login-admin, verify-email, resend-verification, forgot/reset/change password, refresh-token |
| `/users`            | admin user list and status changes, profile read/update/delete, onboarding survey |
| `/firms`            | CRUD, reorder, logo upload                                                    |
| `/challenges`       | CRUD                                                                          |
| `/spreads`          | spreads, symbols, symbol values                                               |
| `/offers`           | exclusive offers CRUD                                                         |
| `/best-sellers`     | promoted firms CRUD                                                           |
| `/announcements`    | per-firm announcements                                                        |
| `/news`             | high impact news CRUD                                                         |
| `/brokers`, `/platforms`, `/payment-methods` | reference data CRUD (admin writes)                   |
| `/faqs`             | CRUD, bulk create, reorder                                                    |
| `/contact-us`       | public submission, admin list and status updates                              |
| `/news-letter`      | subscribe, unsubscribe                                                        |

## Prerequisites

- **Node.js** 20 LTS or newer, with npm
- **Docker Desktop** — used to run PostgreSQL locally (or bring your own Postgres instance)
- **Git**

## Run it on your machine

Follow these steps in order. Start the backend before the frontend, since the frontend calls this API on boot.

### 1. Get the code

```bash
git clone <repository-url>
cd funded-for-you-backend
```

### 2. Start PostgreSQL

The bundled Compose file runs PostgreSQL 18 and maps it to host port **3500**:

```bash
docker compose up -d
```

This creates database `mydb` with user `postgres` and password `postgres`. If you prefer an existing PostgreSQL server, skip this step and point `DATABASE_URL` at it instead.

### 3. Create your environment file

```bash
cp .env.example .env     # macOS/Linux
copy .env.example .env   # Windows
```

### 4. Fill in the values

Open `.env` and review each entry:

- `DATABASE_URL` — leave as-is if you used Docker in step 2.
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` — replace with long random strings.
- `SUPER_ADMIN_PASSWORD` — the password for the admin account seeded at startup.
- `MAIL_*` — SMTP credentials. Without valid ones the API still starts, but emails (verification, password reset) will fail.
- `DO_SPACE_*` — DigitalOcean Spaces credentials. Without valid ones the API still starts, but image uploads will fail.
- `BASE_URL_CLIENT_DEV` / `BASE_URL_SERVER_DEV` — keep the localhost defaults for local development.

Every variable is validated on startup. If one is missing or malformed, the server prints a list of problems and exits.

### 5. Install dependencies

```bash
npm install
```

### 6. Generate the Prisma client and sync the schema

```bash
npm run prisma:gen
```

This runs `prisma generate` followed by `prisma db push`, which creates the tables in your database.

### 7. Start the development server

```bash
npm run dev
```

The API listens on `PORT` (default **5000**) and restarts automatically on file changes, including changes to `.env`. A super admin account is seeded on first boot using `SUPER_ADMIN_PASSWORD`.

### 8. Verify it works

Open <http://localhost:5000> in a browser. A healthy server responds with:

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Server running",
  "data": { "server_url": "http://localhost:5000" }
}
```

### 9. Start the frontend

With the API running, follow the setup guide in the sibling `funded-for-you-frontend` project.

### Running a production build locally

```bash
npm run build
npm run start
```

## Environment variables

See [.env.example](.env.example) for the full annotated list. Summary of what each group controls:

| Variable                                                          | Purpose                                            |
| ----------------------------------------------------------------- | -------------------------------------------------- |
| `NODE_ENV`, `PROJECT_NAME`, `PORT`                                | Runtime mode, app label, listening port            |
| `DATABASE_URL`                                                    | PostgreSQL connection string                       |
| `SUPER_ADMIN_PASSWORD`, `BCRYPT_SALT_ROUNDS`                      | Seeded admin account and password hashing cost     |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN` | Token signing and lifetimes |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`, `MAIL_SECURE`  | Outgoing SMTP                                      |
| `BASE_URL_CLIENT_DEV`, `BASE_URL_SERVER_DEV`, `BASE_URL_CLIENT`, `BASE_URL_SERVER` | Public URLs; the pair used depends on `NODE_ENV` |
| `DO_SPACE_ENDPOINT`, `DO_SPACE_ACCESS_KEY`, `DO_SPACE_SECRET_KEY`, `DO_SPACE_BUCKET` | DigitalOcean Spaces file storage |

Never commit a real `.env`. Keep secrets out of version control and share them through a password manager or your deployment platform.

## Scripts

| Command              | What it does                                              |
| -------------------- | --------------------------------------------------------- |
| `npm run dev`        | Development server with hot reload (`ts-node-dev`)        |
| `npm run build`      | Compile TypeScript to `dist/` and resolve path aliases    |
| `npm run start`      | Run the compiled server from `dist/`                      |
| `npm run prisma:gen` | Generate the Prisma client and push the schema to the DB  |
| `npm run gn-route`   | Scaffold a new feature module under `src/app/`            |

## Troubleshooting

| Symptom                                        | Fix                                                                     |
| ---------------------------------------------- | ----------------------------------------------------------------------- |
| `ENV VALIDATION FAILED` on startup             | A variable in `.env` is missing or malformed; the output lists each one |
| Cannot connect to the database                 | Confirm `docker compose ps` shows Postgres up and `DATABASE_URL` uses port 3500 |
| Frontend requests blocked by CORS              | Add your frontend origin to the allowlist in [src/app.ts](src/app.ts)   |
| Port 5000 already in use                       | Change `PORT` in `.env` and update the frontend URLs to match           |

## Related

- `funded-for-you-frontend` — the Next.js client that consumes this API.
