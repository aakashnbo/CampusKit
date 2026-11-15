# CampusKit — Responsive & Secure Web App

CampusKit is a Next.js 14 application that lists student-focused perks (software, credits, courses) with a secure admin backend. It demonstrates responsive UI, database integration, file handling, metadata scraping, and basic security practices aligned with CSC61104 Group Assignment 1.

## Project Overview
- Target community: Students seeking verified perks and offers
- Key features:
  - Browse responsive catalog of offers with images and metadata
  - Detail pages with overview and claim instructions
  - Claim verification via student email and secure cookie
  - Admin login and protected management pages
  - Import via CSV and image upload for Open Graph (OG) images
  - Metadata scraper for URL title/description/favicon
  - Optional AI-powered overview generation

## Tech Stack
- Framework: Next.js 14 (App Router) + TypeScript
- UI: Tailwind CSS + shadcn/ui components
- Auth: `bohoauth` middleware guarding admin and API routes
- Database: Turso (libsql) via Drizzle ORM
- Utilities:
  - `cheerio` for metadata scraping
  - `openrouter.ai` for AI-generated summaries (optional)
  - `@libsql/client` for DB
- Security: protected paths, secure cookies, env-driven secrets, HTTPS on deployment

## Prerequisites
- Node.js ≥ 18 and npm ≥ 9
- A Turso database (free) and credentials
- macOS or any Unix-like environment for the commands below

## Quick Start (Local)
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a Turso database and credentials:
   - Sign up at https://turso.tech
   - Create a database, retrieve `TURSO_DATABASE_URL`
   - Create an auth token `TURSO_AUTH_TOKEN`
3. Create `.env` at the project root:
   ```env
   TURSO_DATABASE_URL=libsql://<your-db>.turso.io
   TURSO_AUTH_TOKEN=<your-token>

   ADMIN_PASSWORD=<set-a-password>
   JWT_SECRET=<openssl rand -hex 16>

   LOOPS_API_KEY=<optional - for email subscribe>
   OPENROUTER_API_KEY=<optional - for AI summaries>
   OPENROUTER_MODEL=google/gemini-1.5-flash

   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   EXASEARCH_API_KEY=<optional>
   LOGODEV_API_KEY=<optional>
   ```
   - Never commit real secrets. Rotate any sample values.
   
### Using an env.txt File
If you receive the environment variables as a plain text file (for example `env.txt`), follow these steps to use it locally:

1. Place the provided `env.txt` somewhere on your machine.
2. Review the file contents to ensure each line is in the format `KEY=VALUE` (no extra spaces).
3. Copy the file into the project root as `.env.local` (recommended) or `.env`:
   - Terminal (recommended):
     ```bash
     cd /Users/peterultimate/Documents/Project/directory-main
     cp /path/to/env.txt .env.local
     # Or, if you prefer .env
     cp /path/to/env.txt .env
     ```
   - Finder (macOS):
     - Open the project folder in Finder.
     - Press `Cmd + Shift + .` to show hidden files.
     - Copy `env.txt` into the folder, then rename the copy to `.env.local` (or `.env`).
4. Verify the file is present:
   ```bash
   ls -la | grep .env
   ```
5. Proceed with setup and run:
   ```bash
   npm install
   npx drizzle-kit migrate
   npm run db:seed
   npm run dev
   ```
6. Visit `http://localhost:3000/admin/login` and use the `ADMIN_PASSWORD` from the env file.

4. Apply database migrations:
   - Preferred (Drizzle):
     - If you have `drizzle.config.ts`, run:
       ```bash
       npx drizzle-kit migrate
       ```
     - If not, create `drizzle.config.ts` at the project root:
       ```ts
       import { defineConfig } from 'drizzle-kit';
       export default defineConfig({
         dialect: 'sqlite',
         schema: './db/schema.ts',
         out: './migrations',
         dbCredentials: {
           url: process.env.TURSO_DATABASE_URL!,
           authToken: process.env.TURSO_AUTH_TOKEN!,
         },
       });
       ```
       Then run:
       ```bash
       npx drizzle-kit migrate
       ```
   - Alternative (apply one-by-one with the provided script):
     ```bash
     npx tsx scripts/apply-migration.ts
     ```
     Note: This script applies a specific migration file. If you see missing columns, prefer Drizzle migrations above.
5. Seed demo data:
   ```bash
   npm run db:seed
   ```
6. Start the app:
   ```bash
   npm run dev
   ```
7. Visit:
   - User site: `http://localhost:3000`
   - Admin login: `http://localhost:3000/admin/login`
     - Use `ADMIN_PASSWORD` from `.env`

## Core Flows
- Browse offers: Home shows categories, filters, and responsive cards
- Offer detail: `/{slug}` provides overview, metadata, and claim details
- Claim verification:
  - API: `app/api/claim/[slug]/route.ts` checks `isStudentEmail` and sets a secure `student_verified` cookie
- Admin:
  - Login: `app/api/admin/login/route.ts` with middleware in `middleware.ts`
  - Manage: `app/admin/manage/page.tsx`
  - Add imports and uploads: CSV import in server actions; OG image upload via `/api/upload`
- Metadata:
  - `/api/metadata` scrapes title, description, favicon from a target URL
- AI summaries (optional):
  - `/api/generate` calls OpenRouter if `OPENROUTER_API_KEY` is set

## Assignment Mapping
- Modern framework: Next.js 14 with TypeScript
- HTML5/CSS3/JS UI: shadcn/ui + Tailwind components and responsive layouts
- File integration:
  - Image upload and OG proxy
  - CSV import handled in `lib/actions.ts`
  - Turso database via Drizzle ORM
- Security:
  - Admin auth and middleware-protected routes
  - Input validation (baseline implemented; recommended to extend with zod)
  - HTTPS via deployment; local dev runs HTTP
- Accessibility:
  - Screen-reader labels, focus states; use Lighthouse/axe to audit
- Responsiveness:
  - Tailwind responsive utilities throughout components
- Testing:
  - Manual validation of key flows; add automated tests as needed

## Environment Variables
- Required:
  - `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`
  - `ADMIN_PASSWORD`, `JWT_SECRET`
- Optional (feature-dependent):
  - `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`
  - `LOOPS_API_KEY`
  - `NEXT_PUBLIC_SITE_URL`
  - `EXASEARCH_API_KEY`, `LOGODEV_API_KEY`

## Common Issues & Fixes
- Missing DB credentials
  - Error from `db/client.ts`: set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`
- Admin 403 / redirect to login
  - Ensure `ADMIN_PASSWORD` and `JWT_SECRET` are set; login at `/admin/login`
- Images not loading
  - Confirm external hosts are allowed in `next.config.mjs` `images.remotePatterns`
- AI generation errors
  - Set `OPENROUTER_API_KEY`; otherwise `/api/generate` returns a 500 with a helpful message
- Migrations not applying
  - Create `drizzle.config.ts` and run `npx drizzle-kit migrate`
  - Then run `npm run db:seed`

## Accessibility & Responsiveness Checks
- Run Lighthouse in Chrome devtools
- Optional: CLI axe
  ```bash
  npx @axe-core/cli http://localhost:3000 --exit
  ```
- Validate mobile, tablet, desktop views for:
  - Home, Offer detail, Admin manage

## Security Notes
- Do not commit `.env`; it is already ignored in `.gitignore`
- Rotate any sample keys or tokens immediately
- Cookies:
  - `student_verified` is `httpOnly`, `sameSite:lax`; set `secure:true` automatically when deployed over HTTPS
- Add security headers on deployment (CSP, HSTS, X-Content-Type-Options, Referrer-Policy)

## Scripts
- Dev: `npm run dev`
- Build: `npm run build`
- Start: `npm run start`
- Lint: `npm run lint`
- DB:
  - Seed: `npm run db:seed`
  - Migrate: `npx drizzle-kit migrate`

## Directory Pointers (for Review)
- `app/api/metadata/route.ts` — URL metadata scraping
- `app/api/og/route.ts` — OG image proxy/fallback
- `app/api/claim/[slug]/route.ts` — student verification + cookie
- `app/api/upload/route.ts` — image upload
- `lib/boho.ts` + `middleware.ts` — admin auth and protected paths
- `db/schema.ts` — Drizzle ORM models
- `db/seed.ts` — categories and sample bookmarks

---

For the teaching staff: this README outlines setup, security considerations, and where each requirement is implemented. If any step blocks locally (e.g., migrations), use the Drizzle config guidance above or contact the group for a read-only Turso DB URL.
