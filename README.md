# Youth Ever Taskforce Foundation

Full-stack website and management platform for the Youth Ever Taskforce Foundation, an independent youth-driven non-governmental foundation based at Inzozi Library, Nyakaliro, Rwanda.

The application combines a bilingual public website (English/Kinyarwanda), a member portal, and an administrator dashboard. Content, applications, inquiries, members, media, and settings are stored in MongoDB. Images are uploaded to Cloudinary.

## Stack

- React 19, React Router, TanStack Query, React Hook Form, Zod
- Vite 8, Tailwind CSS 4, Radix UI, Lucide icons, Sonner
- Express 4, Mongoose 9, MongoDB
- JWT sessions stored in the database, bcrypt password hashing, cookie-based CSRF protection
- Cloudinary image storage via Multer memory uploads
- TypeScript everywhere, run directly with `tsx`

## Requirements

- Node.js 20.19 or newer (Node 22 LTS recommended)
- npm 10 or newer
- MongoDB 7 or newer (local or Atlas)
- A Cloudinary account for media uploads (optional in development)

## Quick Start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your environment file:

   ```bash
   copy .env.example .env
   ```

3. Set at least `JWT_SECRET` in `.env`. For a local database, either start MongoDB locally (the default URI is `mongodb://127.0.0.1:27017/yetf`) or set `MONGODB_URI`.

4. Create the first administrator. Choose one of:
   - Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` (8+ characters), and optionally `ADMIN_NAME`. The account is created at startup.
   - Set `ADMIN_PASSCODE` and sign in with that passcode.
   - Leave both empty and use the first-run setup form at `/admin/login`.

5. Start the application:

   ```bash
   npm run dev
   ```

   The Express server runs on `http://localhost:3000` and mounts Vite in middleware mode for hot reloading.

6. Build and run in production mode:

   ```bash
   npm run build
   ```

   Set `NODE_ENV=production`, then:

   ```bash
   npm start
   ```

   Express serves the compiled `dist/` frontend and the API from the same origin.

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | HTTP port. Default `3000`. |
| `APP_URL` | Recommended | Public site URL used by `robots.txt` and `sitemap.xml`. |
| `TRUST_PROXY` | No | Set to `true` when running behind a reverse proxy so rate limiting sees client IPs. |
| `MONGODB_URI` | Production | MongoDB connection string. Defaults to `mongodb://127.0.0.1:27017/yetf` outside production. |
| `SEED_DATABASE` | No | Set to `true` to re-upsert baseline content on every startup. |
| `JWT_SECRET` | Production | Signing secret, at least 32 characters. Falls back to `SESSION_SECRET`. |
| `SESSION_TTL_HOURS` | No | Session lifetime in hours. Default `12`, clamped between 15 minutes and 7 days. |
| `ADMIN_PASSCODE` | No | Enables passcode administrator login. Takes precedence over database login. |
| `ADMIN_EMAIL` | No | Email for the initial database administrator created at startup. |
| `ADMIN_PASSWORD` | No | Password for the initial administrator (8+ characters). |
| `ADMIN_NAME` | No | Display name for the initial administrator. |
| `ADMIN_REGISTRATION_OPEN` | No | Set to `false` to disable public administrator sign-up. Defaults to open. |
| `ADMIN_REGISTRATION_PASSCODE` | Recommended when open | Shared invite passcode required at `/admin/register`. |
| `CLOUDINARY_CLOUD_NAME` | For uploads | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | For uploads | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | For uploads | Cloudinary API secret. |
| `CLOUDINARY_FOLDER` | No | Cloudinary folder. Default `youth-ever-taskforce`. |
| `MAX_UPLOAD_MB` | No | Maximum image/member-document upload size in MB. Default `5`. |

Administrator self-registration is available at `/admin/register`. The first registered account
becomes the primary administrator; later accounts receive the reviewer role. For production,
configure `ADMIN_REGISTRATION_PASSCODE` or set `ADMIN_REGISTRATION_OPEN=false` after onboarding.
Primary administrators can also create accounts and manage roles from **Admin → Settings**.

Generate a strong secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Express with Vite middleware and hot reload (`tsx watch`). |
| `npm start` | Start the production server with `tsx`. |
| `npm run build` | Build the frontend into `dist/`. |
| `npm run preview` | Preview the Vite build. |
| `npm run lint` | Type-check the whole project with `tsc --noEmit`. |
| `npm test` | Run the CMS helper unit tests with Node's test runner. |
| `npm run clean` | Remove `dist/`. |

## Project Structure

```text
server.ts                  Server entry point: config checks, DB, seed, HTTP listen
server/
  app.ts                   Express app, security middleware, rate limits, Vite/static serving
  auth.ts                  JWT sessions, cookies, CSRF, bcrypt, lockout helpers
  cloudinary.ts            Cloudinary configuration, upload, delete
  db.ts                    MongoDB connection lifecycle
  http.ts                  Errors, async wrapper, validation helper, normalizers
  models.ts                Mongoose schemas and indexes
  seed.ts                  Baseline and administrator seeding
  seedData.ts              Initial bilingual content
  store.ts                 Settings, audit logs, slug/title uniqueness helpers
  validation.ts            Zod request schemas
  routes/
    public.ts              Public content, forms, health, auth status/login
    member.ts              Member registration, login, profile, applications
    admin.ts               Administrator CMS, moderation, media, meetings, settings, users
src/
  components/              Shared UI and admin components
  features/                Public, member, and admin feature modules
  pages/                   Route-level pages
  services/api.ts          Typed client for every API endpoint
  lib/sessionCookies.ts    Cookie names and sentinel shared by client and server
  locales/                 English and Kinyarwanda translations
  schemas/                 Client-side form schemas
  types/                   Shared domain types
  utils/                   CMS helpers and tests
```

## Authentication and Security

- Passwords are hashed with bcrypt (cost 12).
- Sessions are signed JWTs (HS256) with issuer `yetf-api` and audience `yetf-web`.
- Every session is also stored in MongoDB with a hashed token, hashed CSRF token, expiry, and TTL index. Deleting the database record revokes the session immediately.
- Administrator and member sessions use separate cookie realms (`yetf.admin.sid`, `yetf.member.sid`) and separate CSRF cookies.
- Session cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` in production. CSRF cookies are readable by the client so it can send the `x-csrf-token` header.
- Unsafe requests authenticated by cookies must include a matching CSRF header. Bearer tokens are supported for API clients.
- Failed logins are tracked; five failures lock the account for 15 minutes.
- Suspending a member revokes all of their sessions. Logging out revokes the current session.
- Administrator access is permission-based with built-in `admin`, `editor`, and `reviewer` roles plus configurable custom roles. Only accounts with `admins.manage` can manage administrator accounts or roles, and the last primary administrator cannot be removed.
- Helmet, compression, request size limits, and rate limiting are enabled. Forms are limited to 20 submissions per hour per IP, authentication to 30 attempts per 15 minutes, and general API traffic to 900 requests per 15 minutes.
- Duplicate protection uses unique indexes plus normalized deduplication keys:
  - Unique member email and normalized phone number.
  - Unique CMS slugs with automatic suffixes.
  - Case-insensitive duplicate title checks.
  - Duplicate contact and membership submissions return `409`.
  - Members cannot apply to the same opportunity twice.

## API Overview

All responses are JSON. Errors use `{ "error": "message", "code": "OPTIONAL_CODE" }`.

### Public

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/robots.txt` | Robots policy and sitemap link. |
| `GET` | `/sitemap.xml` | Static and dynamic public URLs. |
| `GET` | `/api/health` | Health check. |
| `GET` | `/api/public/bootstrap` | Published content, settings, public member profiles, and statistics. |
| `GET` | `/api/public/meetings` | Upcoming and completed meetings for the public attendance form. |
| `POST` | `/api/attendance` | Register meeting attendance; returns the generated `YETF-XXXXXXXX-YYYY` ID. |
| `POST` | `/api/contact` | Submit a contact inquiry. |
| `POST` | `/api/membership/apply` | Submit a membership or mentor application. |
| `GET` | `/api/auth/status` | Administrator configuration and current session status. |
| `POST` | `/api/auth/bootstrap-admin` | Claim the first administrator account when none exists. |
| `POST` | `/api/auth/register-admin` | Public administrator registration; first account is primary admin, later accounts are reviewers by default. |
| `POST` | `/api/auth/login` | Administrator login with passcode or database credentials. |

### Member

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/member/register` | Register a member account or claim an approved application profile. |
| `POST` | `/api/member/login` | Member login. |
| `POST` | `/api/member/logout` | Revoke the member session. |
| `GET` | `/api/member/me` | Current member profile. |
| `PATCH` | `/api/member/profile` | Update profile, privacy, and achievement data. |
| `POST` | `/api/member/media/upload` | Upload a profile image or member document (`multipart/form-data`, field `file`). |
| `DELETE` | `/api/member/media` | Delete the authenticated member's own avatar or document (`publicId`). |
| `POST` | `/api/member/opportunities/:id/apply` | Apply to an open opportunity. |

### Administrator

All administrator routes below `/api/admin` require an administrator session, except logout.

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/admin/logout` | Revoke the administrator session. |
| `GET` | `/api/admin/overview` | Dashboard data for all managed collections. |
| `POST/PUT/DELETE` | `/api/admin/pages[/:id]` | Manage CMS pages. |
| `POST/PUT/DELETE` | `/api/admin/programs[/:id]` | Manage programs. |
| `POST/PUT/DELETE` | `/api/admin/projects[/:id]` | Manage projects. |
| `POST/PUT/DELETE` | `/api/admin/news[/:id]` | Manage news articles. |
| `POST/PUT/DELETE` | `/api/admin/opportunities[/:id]` | Manage opportunities. |
| `POST/PUT/DELETE` | `/api/admin/meetings[/:id]` | Manage meetings; deleting a meeting also removes its attendance records. |
| `DELETE` | `/api/admin/attendance/:id` | Delete an attendance record. |
| `PATCH` | `/api/admin/applications/:id` | Review applications and approve members. |
| `PATCH` | `/api/admin/members/:id` | Moderate members, roles, and achievement verification. |
| `POST/PUT/DELETE` | `/api/admin/partners[/:id]` | Manage partners. |
| `POST` | `/api/admin/media/upload` | Upload an image to Cloudinary (`multipart/form-data`, field `image`). |
| `POST/PUT/DELETE` | `/api/admin/media[/:id]` | Manage media records; deleting also removes the Cloudinary asset. |
| `PATCH` | `/api/admin/inquiries/:id` | Update inquiry status. |
| `PUT` | `/api/admin/settings` | Update site settings. |
| `POST/PATCH/DELETE` | `/api/admin/users[/:id]` | Manage administrator accounts (requires `admins.manage`; the last primary administrator is protected). |
| `GET/POST/PUT/DELETE` | `/api/admin/roles[/:id]` | List, create, update, and delete roles (requires `admins.manage`). |

## Data Model

MongoDB collections: `admins`, `members`, `sessions`, `pages`, `programs`, `projects`, `news`, `opportunities`, `opportunityapplications`, `partners`, `media`, `applications`, `inquiries`, `meetings`, `attendances`, `auditlogs`, and `settings`.

Meetings store a date (`YYYY-MM-DD`), location, description, and status (`scheduled`, `completed`, `cancelled`). Attendance records are unique per meeting and normalized phone number, and store the generated `YETF-XXXXXXXX-YYYY` attendance ID, meeting snapshot fields, attendee details, and `submittedAt`.

Documents use stable string IDs in addition to MongoDB `_id`. API responses omit internal fields such as `_id`, `__v`, password hashes, session hashes, lockout counters, and deduplication keys.

Member profiles are private by default. Public member profiles are returned only when the member is approved and has enabled `visibility.profilePublic`; fields are filtered by the member's visibility settings.

## Media Uploads

The admin dashboard uploads images through `POST /api/admin/media/upload`. The server validates the MIME type (JPEG, PNG, WebP) and size, streams the buffer to Cloudinary, and returns `{ url, publicId, width, height }`. Store the returned `url` and `publicId` on media records. Deleting a media record removes the corresponding Cloudinary asset when a `publicId` is present.

Without Cloudinary credentials, upload endpoints return a clear configuration error. Existing external image URLs remain supported.

## Seeding

On startup, if the `pages` collection is empty or `SEED_DATABASE=true`, baseline bilingual content is upserted by ID. The global settings document is created when missing. Audit log seeds are added only when the log is empty. An administrator is created from `ADMIN_EMAIL`/`ADMIN_PASSWORD` when both are provided and the account does not already exist.

## Testing and Verification

```bash
npm run lint
npm test
npm run build
```

`npm run lint` type-checks the client, server, and shared utilities. The unit tests cover CMS normalization, slugging, translation completeness, and public profile sanitization.

## Production Notes

- The Render backend is configured at `https://youthevertaskforce.onrender.com`.
- The Vercel public frontend is configured at `https://youthever.vercel.app`.
- Vercel proxies `/api/*`, `/robots.txt`, and `/sitemap.xml` to the Render backend.
- CORS allows the Vercel and Render origins, including credentialed cookie/CSRF requests.
- Set `APP_URL=https://youthevertaskforce.onrender.com` on Render.
- Set the Vercel custom domain or deployment URL as the canonical public frontend URL.
- Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, and `APP_URL`.
- Set `TRUST_PROXY=true` behind a reverse proxy or load balancer.
- Serve over HTTPS so `Secure` session cookies are accepted.
- Use a MongoDB user restricted to the application database.
- **MongoDB Atlas IP access list:** in Atlas, open **Security → Network Access → IP Access List** and add the outbound IP addresses shown for the Render web service. Include every address Render lists for the service's region/instance type, and update the Atlas list if Render's outbound addresses change. For local development, add only your current public IP. Do not use `0.0.0.0/0` for a production database.
- Configure `ADMIN_REGISTRATION_PASSCODE` in Render before enabling public administrator registration; set `ADMIN_REGISTRATION_OPEN=false` to close registration when onboarding is complete.
- Keep `.env` out of version control and rotate `JWT_SECRET` if it is exposed; rotating it invalidates all sessions.
- Back up MongoDB and Cloudinary assets together so media references remain valid.
- The production server serves `dist/`, so run `npm run build` before `npm start`.
