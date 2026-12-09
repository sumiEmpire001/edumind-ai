"""Vercel ASGI entry point. Run database migrations and workers separately."""

from app.main import create_app

app = create_app()
