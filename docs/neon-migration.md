# EduMind AI on Neon

EduMind continues to use FastAPI, SQLAlchemy, psycopg and the eight existing Alembic
migrations. The Frankfurt Neon project `edumind_ai` runs PostgreSQL 16. Use its
`neon-migration-preview` branch for deployment tests and a separate database target
for production. Rebuilding the schema creates an empty database, and existing Render
accounts and documents require an independently available backup to restore.

## Develop from Android

Open [the migration branch](https://github.com/sumiEmpire001/edumind-ai/tree/codex/neon-migration)
in Chrome. Open **Code → Codespaces → Create codespace on codex/neon-migration** using
the personal account’s included quota. Open the codespace in the browser. Run
`bash .devcontainer/start.sh` in the terminal, then open port 5173 from **Ports**.
Keep the forwarded port private. Stop the codespace when done to conserve quota.
The script creates an isolated PostgreSQL and pgvector database inside the codespace.
Push commits from the VS Code source control panel or terminal.

## Release configuration

- Run `alembic upgrade head` from `backend/` against the direct Neon endpoint as the
  migration owner. Run it before deploying API traffic and check
  `/api/v1/health/ready` afterwards.
- Set `DATABASE_URL` on the API using a dedicated runtime role and
  `postgresql+psycopg://…?sslmode=verify-full&sslrootcert=system&channel_binding=require`.
  Keep migrations and backup credentials out of the web service. Store `JWT_SECRET`
  and any Gemini or storage keys as private API environment variables.
- Run Vercel's FastAPI preview with root `backend`, Python 3.12 and
  `APP_ENV=production` for secure cookies and strict transport settings. The frontend
  Vercel root is `frontend`. Set `VITE_API_BASE_URL=/` and `EDUMIND_API_ORIGIN`
  to the intended HTTPS API origin. When the API preview uses Deployment Protection,
  set `EDUMIND_API_PREVIEW_BYPASS` as a sensitive frontend **Preview** variable.
  Configure exact frontend origins in the API's `CORS_ORIGINS` JSON array.
- Initialize the real administrator using the existing `app.auth.initial_admin`
  procedure in a trusted release environment with temporary `INITIAL_ADMIN_*`
  secrets, then clear them. Use a Gemini key from the user's Google account and
  verify a real generation against its configured model before accepting chat.
- Keep document storage private. The existing Docker image installs Poppler,
  Tesseract and the report fonts. Full background indexing and scanned-PDF OCR
  need a compatible Docker worker with the same scoped database, storage and Gemini
  settings. A Vercel request-scoped function can serve the HTTP application. A
  persistent worker needs a host that keeps the worker process running.

## Backups and recovery

Neon point-in-time recovery and native snapshots protect the database within the
project’s configured retention. For an independent encrypted copy, the GitHub
backup workflow dumps the direct Neon endpoint, restores the archive into a fresh
runner database, checks the schema and pgvector, and uploads only the encrypted
archive. Its archive covers PostgreSQL. Uploaded files require a separate protected
copy of their object storage.

To enable the workflow after it reaches the default branch, set
`NEON_BACKUP_DSN` as an Actions secret using a direct, TLS-verified PostgreSQL URL
with read access to every application table, and set `BACKUP_AGE_RECIPIENT` to an
age public key in Actions variables. Store the private recovery key independently
of GitHub. Set `NEON_BACKUP_ENABLED=true` and manually run the workflow once.
Download a resulting encrypted archive, decrypt offline with the recovery key,
and restore it into a disposable PostgreSQL 16 database with pgvector before
relying on it. The scheduled run uses 03:23 UTC and GitHub retains archives for
seven days. Public-repository inactivity can pause GitHub schedules.

Promote only after browser registration, login and session refresh work through
the same-origin HTTPS route, admin authorization works, document and AI flows
pass, and a backup has been recovered without replacing either source database.

## Study Chat without external APIs

Set `LOCAL_STUDY_ONLY=true` on the backend to answer text searches from the
bundled, licensed study library. The mode disables Gemini and live web research,
including when a key is present. Study Chat shows attributed excerpts and says
when the library has no match. Contributor and administrator library commands
retain their existing permissions. Studio supports manual writing and export.
The launch script enables this mode in Codespaces.
