"""Vercel ASGI entry point. Run database migrations and workers separately."""

import certifi
from pydantic import SecretStr
from sqlalchemy.engine import make_url

from app.core.config import get_settings
from app.main import create_app

settings = get_settings()
url = make_url(settings.database_url.get_secret_value())
if url.query.get("sslrootcert") == "system":
    # The bundled libpq can use a different trust path from Vercel's base image.
    url = url.update_query_dict({"sslrootcert": certifi.where()})
    settings = settings.model_copy(
        update={"database_url": SecretStr(url.render_as_string(hide_password=False))}
    )
app = create_app(settings)
