"""Database connectivity helpers for the Smart Agriculture backend."""
from contextlib import contextmanager
from typing import Generator
from urllib.parse import quote_plus

from sqlalchemy import text, create_engine
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker, declarative_base

from .config import settings


def _build_connection_url() -> str:
    """Build a SQLAlchemy compatible URL using PyMySQL as the driver."""

    password = quote_plus(settings.db_password)
    return (
        f"mysql+pymysql://{settings.db_user}:{password}"
        f"@{settings.db_host}:{settings.db_port}/{settings.db_name}"
    )


DATABASE_URL = _build_connection_url()
_engine = create_engine(DATABASE_URL, pool_pre_ping=True, future=True)
SessionLocal = sessionmaker(bind=_engine, autocommit=False, autoflush=False, future=True)
Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    """Dependency that yields a SQLAlchemy session."""

    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@contextmanager
def db_session() -> Generator[Session, None, None]:
    """Context manager alternative for scripts or background jobs."""

    db = SessionLocal()
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def check_database_connection() -> None:
    """Raise RuntimeError when the database connection fails."""

    try:
        with _engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except SQLAlchemyError as exc:
        raise RuntimeError("Unable to connect to the database") from exc
