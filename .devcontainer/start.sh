#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Only the disposable database in this Codespace uses these credentials.
export POSTGRES_DB=edumind
export POSTGRES_USER=edumind
export POSTGRES_PASSWORD=codespace-local-postgres
export DATABASE_URL="postgresql+psycopg://${POSTGRES_USER}:${POSTGRES_PASSWORD}@127.0.0.1:5432/${POSTGRES_DB}"
export APP_ENV=development
export LOCAL_STUDY_ONLY=true
export VITE_API_BASE_URL=/
if [[ -n "${CODESPACE_NAME:-}" ]]; then
    export CORS_ORIGINS="[\"https://${CODESPACE_NAME}-5173.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}\"]"
else
    export CORS_ORIGINS='["http://localhost:5173"]'
fi

mkdir -p backend/.venv
if [[ ! -f backend/.venv/codespace-jwt ]]; then
    (umask 077; backend/.venv/bin/python -c 'import secrets; print(secrets.token_urlsafe(48))' > backend/.venv/codespace-jwt)
fi
export JWT_SECRET
JWT_SECRET="$(<backend/.venv/codespace-jwt)"

docker compose up -d --wait db
(
    cd backend
    .venv/bin/alembic upgrade head
    exec .venv/bin/uvicorn app.main:create_app --factory --reload --host 127.0.0.1
) &
backend_pid=$!
trap 'kill "$backend_pid" 2>/dev/null || true' EXIT
npm run dev --prefix frontend -- --port 5173 --strictPort
