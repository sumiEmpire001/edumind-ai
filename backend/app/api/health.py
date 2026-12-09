import logging

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from sqlalchemy.exc import DBAPIError

from app.database.session import check_database

router = APIRouter(prefix="/api/v1/health", tags=["health"])
logger = logging.getLogger("edumind")


@router.get("/live")
def live() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/ready")
def ready(request: Request) -> JSONResponse:
    reason = "schema_or_extension"
    try:
        available = check_database(request.app.state.engine)
    except DBAPIError as exc:
        reason = "database_error"
        message = str(exc.orig).lower()
        for fragment, category in (
            ("password authentication failed", "database_credentials"),
            ("role does not exist", "database_role"),
            ("root certificate file", "database_ca_missing"),
            ("certificate verify failed", "database_certificate"),
            ("channel binding", "database_channel_binding"),
            ("unsupported startup parameter", "database_startup_parameter"),
            ("permission denied", "database_permissions"),
            ("could not translate host", "database_hostname"),
            ("timeout expired", "database_timeout"),
            ("connection refused", "database_connection_refused"),
        ):
            if fragment in message:
                reason = category
                break
        available = False
    except Exception as exc:
        reason = type(exc).__name__
        available = False
    if not available:
        logger.warning(
            f"readiness_failed reason={reason}", extra={"request_id": request.state.request_id}
        )
    return JSONResponse(
        {"status": "ready" if available else "unavailable"}, status_code=200 if available else 503
    )
