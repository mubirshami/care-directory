# Care Directory

A Resource Directory PWA. Visitors browse approved medical practices and providers on a public home page. Practices add themselves through a public survey, and an admin approves each submission before it goes live.

## Live links

| Environment | URL                                        |
| ----------- | ------------------------------------------ |
| dev         | https://care-directory.up.railway.app      |
| test        | https://care-directory-test.up.railway.app |

- Public survey: `/survey/care-directory-survey` on either site
- Admin login: `/login`. The test admin email and password are sent privately, not stored in this repo.

## Tech stack

Next.js 16 (App Router, TypeScript strict), PostgreSQL, Prisma 6 (migrations and seed), NextAuth v5 (credentials), Zod, Tailwind CSS 4 with shadcn/ui, Recharts, Railway (dev and test environments), GitHub Actions.

## What works

**Public home page**

- Shows active resources only, 10 per page. Search, sorting and paging all run on the server.
- Search by name, category or address (street, city, state, ZIP), plus a category filter.
- Sort by Daily mix (a random order that stays the same for the whole day), A to Z, or Z to A.
- My location: asks the browser for your location, then adds Nearest and Farthest sorting with the distance on each card.
- Cards or list view. The choice is kept in the URL and remembered in a cookie.
- "Read more" opens in place and shows every survey answer, grouped by survey section.
- Open now / Closed badge, worked out from the office hours and the practice's time zone.
- Loading, empty and error states.

**Public survey** (`/survey/[id]`)

- Every field is drawn from the stored survey definition (the Appendix A survey from the seed). Nothing is hard-coded in the form.
- Required and optional fields, "Other (please specify)", N/A options, a live word counter (250 words) and ZIP and phone format checks.
- One validation schema, built from the survey definition, runs in the browser and again in the server action.
- Terms text with a required "I acknowledge and agree" checkbox.
- Honeypot field against bots. A thank-you message after submitting. Every submission is saved as Pending.

**Admin** (all pages and actions are checked on the server)

- Login with a bcrypt-hashed password, and logout.
- Dashboard: stat cards (active resources, pending responses, admins) and a Recharts bar chart of resources per category.
- Responses: table with server-side paging, search by practice name, and a status filter. The detail view shows every answer by section.
- Approve or reject with a note. Approving creates the live resource and marks the response approved in one transaction. The reviewer and the review time are recorded.
- Resources: table with paging, search and a category filter, activate/deactivate (inactive resources disappear from the home page right away), and delete with a confirm step.

**PWA**

- Web app manifest with 192 and 512 icons, a maskable icon and an Apple touch icon.
- Hand-written service worker (`public/sw.js`). It precaches the offline page and icons, serves the offline page when a page can't load, caches static assets, and never caches `/admin`, `/api` or `/login`.
- Offline page and an Install button (shown when the browser offers installation).

**CI/CD**

- Pull requests into `dev` or `test` run lint, type check, build, commitlint on every commit, and a check of the PR title.
- A push to `dev` or `test` runs lint, type check and build, then `prisma migrate deploy` on that environment's database, then deploys to the matching Railway environment.

## Run it locally

Needs Node 22 and a PostgreSQL database.

1. Install packages: `npm install`. If install scripts are turned off on your machine, also run `npx prisma generate`.
2. Start a local Postgres, for example with Docker:
   ```
   docker run --name rd-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=resource_directory -p 5433:5432 -d postgres:16
   ```
3. Copy `.env.example` to `.env` and fill in the values (see the next section).
4. Create the tables: `npx prisma migrate dev`
5. Add the seed data: `npx prisma db seed`. It is safe to run more than once.
6. Start the app: `npm run dev`, then open http://localhost:3000

## Environment variables

| Name                  | Where it is used                                                             | Example                                                                                 |
| --------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `DATABASE_URL`        | Prisma, at runtime and for migrations and the seed                           | `postgresql://postgres:postgres@localhost:5433/resource_directory?schema=public`        |
| `AUTH_SECRET`         | NextAuth, to sign the session cookie. Use a different value per environment. | output of `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `SEED_ADMIN_EMAIL`    | Seed only: email of the first admin                                          | `admin@example.com`                                                                     |
| `SEED_ADMIN_PASSWORD` | Seed only: password of the first admin (stored as a bcrypt hash)             | a strong password                                                                       |
| `SEED_ADMIN_NAME`     | Seed only: display name of the first admin (optional, defaults to "Admin")   | `Admin`                                                                                 |

On Railway, `DATABASE_URL` comes from the Postgres service and `AUTH_SECRET` is set on the `web` service. GitHub Actions uses two environment secrets in each of its `dev` and `test` environments: `DATABASE_URL` (the Railway public database URL, used for migrations) and `RAILWAY_TOKEN` (a Railway project token, used for the deploy).

## Scripts

| Command                                   | What it does                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------------- |
| `npm run dev`                             | Start the dev server                                                            |
| `npm run build` / `npm start`             | Production build and start                                                      |
| `npm run lint`                            | ESLint                                                                          |
| `npm run typecheck`                       | Generate route types, then `tsc --noEmit`                                       |
| `npm run format` / `npm run format:check` | Prettier                                                                        |
| `npx prisma migrate dev`                  | Create and apply migrations locally                                             |
| `npx prisma migrate deploy`               | Apply migrations (used by the deploy workflow)                                  |
| `npx prisma db seed`                      | Seed the admin, the Appendix A survey, the 5 categories and 10 sample resources |

There are no automated tests yet (see "What I left out and why").

## Folder structure

```text
.github/workflows/
  ci.yml                  PR checks: lint, typecheck, build, commitlint, PR title
  deploy.yml              push to dev/test: checks, migrate deploy, railway up
app/
  (public)/               public site: home page, survey page, layout, loading and error states
  admin/                  dashboard, responses (list, detail, approve/reject), resources
  api/auth/[...nextauth]/ NextAuth route
  login/                  admin login page and action
  offline/                PWA offline page
  manifest.ts             web app manifest
  layout.tsx              root layout, registers the service worker
components/
  admin/                  category chart, confirm button
  directory/              resource card/row, pagination, view toggle, location button
  pwa/                    install button, service worker registration
  survey/                 survey form, field input, answers grouped by section
  ui/                     shadcn/ui components
lib/
  auth.ts                 NextAuth setup (credentials + bcrypt)
  auth-guard.ts           requireAdmin(), called by every admin page and action
  db.ts                   shared Prisma client
  directory/              home page query, URL params, distance, open/closed check
  survey/                 survey types, validation, submit action, response-to-resource mapping
prisma/
  schema.prisma           models, enums, relations, indexes
  migrations/             SQL migrations
  seed.ts                 admin, Appendix A survey, categories, sample resources
public/
  icons/                  PWA icons
  sw.js                   service worker
proxy.ts                  redirects logged-out visitors away from /admin
```

## Database design

| Model            | Purpose                                                                                                                                                           |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AdminUser`      | Admins: email (unique), name, bcrypt password hash, role (OWNER/ADMIN), status (ACTIVE/DISABLED)                                                                  |
| `Survey`         | Title, intro text, closing message, terms text, status (DRAFT/PUBLISHED), and a pointer to its current version                                                    |
| `SurveyVersion`  | A frozen copy of the survey's sections and fields as JSON, numbered per survey (unique on survey + version number)                                                |
| `SurveyResponse` | The answers (JSON keyed by field id), the version they were given on, status (PENDING/APPROVED/REJECTED), review note, reviewer and review time                   |
| `Resource`       | The live directory entry created on approval: name, description, address, phone, website, office hours, time zone, age range, wait time, coordinates, active flag |
| `Category`       | The 5 categories, linked to resources many-to-many                                                                                                                |

Indexes cover the common filters: responses by status and date, responses by name, resources by active flag and by name.

## Decisions and trade-offs

- **Survey stored as a JSON definition per version.** Each version keeps its sections and fields as one JSON document, and each response points to the version it was filled in on. Old answers always display with the questions they were given for. JSON read from the database is checked with Zod before use, so no `any` is needed.
- **Fields have roles.** A field can carry a role (name, street, phone, category, office hours and so on). On approval, the answers with roles are copied into `Resource` columns, so the home page can search and sort with normal database queries.
- **Search, sort and paging on the server.** The home page loads the matching ids first, sorts them on the server for every sort mode, then loads full rows for one page only. The daily order comes from a hash of the resource id and today's date, so it is random but stable within a day and never repeats items across pages.
- **Distance.** Haversine distance from the visitor's browser location. The seed resources have fixed coordinates. New submissions have no coordinates because there is no geocoding yet, so they sort last for Nearest and Farthest.
- **Analytics source.** The dashboard chart counts resources per category straight from the database. PostHog is not connected (see below).
- **Image storage.** Not built (see below).
- **Auth.** NextAuth credentials with JWT sessions. `proxy.ts` is the first gate for `/admin`. Every admin page and server action also calls `requireAdmin()`, which re-checks the user in the database.
- **Seed runs by hand per environment,** not on every deploy. It uses upserts, so running it again changes nothing.

## Appendix A field mapping

| #     | Field                                                   | Card / list row                                     | Read more    |
| ----- | ------------------------------------------------------- | --------------------------------------------------- | ------------ |
| 1     | Practice Name                                           | Title                                               | Yes          |
| 2     | Provider Name                                           | —                                                   | Yes          |
| 3     | Provider Gender                                         | —                                                   | Yes          |
| 4     | Practice/Provider Category                              | Badges                                              | Yes          |
| 5     | Specialty                                               | Start of the description (card view)                | Yes          |
| 6–9   | Street, City, State, ZIP                                | Address line                                        | Yes          |
| 10    | Main Phone Number                                       | Phone link                                          | Yes          |
| 11    | Website                                                 | "Website" link (hidden when N/A)                    | Yes          |
| 12–15 | Office hours start/end day and time                     | Open now / Closed badge                             | Yes          |
| 16    | Time Zone                                               | Used for the Open now / Closed badge                | Yes          |
| 17    | Age range of patients served                            | —                                                   | Yes          |
| 18    | Image                                                   | Not built                                           | —            |
| 19–22 | New patients, availability, same-day, online scheduling | —                                                   | Yes          |
| 23    | Average Waiting Time                                    | —                                                   | Yes          |
| 24    | Insurance plans                                         | —                                                   | Yes          |
| 25    | Languages                                               | —                                                   | Yes          |
| 26    | Services and capabilities                               | —                                                   | Yes          |
| 27    | Additional Information                                  | Rest of the description, cut to 3 lines (card view) | Yes, in full |
| 28    | Terms and conditions text                               | Shown on the survey above the checkbox              | —            |
| 29    | Terms acknowledgement                                   | Must be ticked to submit                            | —            |

## Naming conventions

- Files and folders in kebab-case (followed by hand, not enforced by a lint rule)
- camelCase for variables and functions, PascalCase for React components and types
- Strict TypeScript with no `any` (the Next.js ESLint preset reports it)
- Conventional Commits, checked by commitlint in CI. Formatting by Prettier.

## Deployment

1. Railway project with two environments, `dev` and `test`. Each has a `web` service and its own Postgres.
2. GitHub environments `dev` and `test` hold `DATABASE_URL` and `RAILWAY_TOKEN`.
3. Work happens on a feature branch, then a PR into `dev` (CI runs), merge (deploys to dev), then a PR from `dev` into `test` (deploys to test).
4. Each deploy runs `prisma migrate deploy` before `railway up`.
5. Each database was seeded once from a local machine with `npx prisma db seed`, with `DATABASE_URL` set to that environment's public URL.

## What I left out and why

The brief asks to put an end-to-end flow (survey, approval, home page) ahead of breadth. That is what I built first, and these parts did not fit in the time:

| Left out                                                                               | Why / what exists instead                                                                                                                                     |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Survey builder UI (create, edit, reorder fields, preview, duplicate, publish)          | Largest single feature. The survey is still dynamic: the form and Read more are drawn from the stored version JSON, and the schema already supports versions. |
| Inviting admins, editing/deleting admins, email (Nodemailer) and the notification bell | Needs SMTP, which Railway blocks on its Trial and Hobby plans, plus several extra pages. Only the seeded admin exists.                                        |
| PostHog (page views, "category used" event) and Year/Month/Date filters                | Lower priority than the main flow. The dashboard has stat cards and a per-category chart from the database.                                                   |
| Image upload                                                                           | Not built, so cards have no image.                                                                                                                            |
| Edit resource form                                                                     | Admins can activate, deactivate and delete, but not edit.                                                                                                     |
| Office hours, age range and wait time on the card                                      | They appear in Read more and drive the Open/Closed badge, but are not printed on the card itself.                                                             |
| Geocoding of new submissions                                                           | New resources have no coordinates, so they sort last for Nearest and Farthest.                                                                                |
| Rate limiting                                                                          | Spam protection is the honeypot field only.                                                                                                                   |
| Automated tests                                                                        | Not written. Lint, type check and build run on every PR.                                                                                                      |
