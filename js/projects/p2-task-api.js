// Guided project P2: a task service for several users, from an empty folder to a container image.
const F = (s, ...v) => String.raw(s, ...v);   // the sources keep their backslashes; no backticks or ${ inside

/* ---------- the finished project (tools/verify-projects.mjs runs its tests as a whole) ---------- */
const files = {
  '.dockerignore': F`.git
.venv
.env
*.db
__pycache__
tests
`,
  'alembic.ini': F`[alembic]
script_location = %(here)s/migrations
`,
  'compose.yaml': F`services:
  db:
    image: postgres:18
    environment:
      POSTGRES_DB: tasks
      POSTGRES_USER: tasks
      POSTGRES_PASSWORD: made-up-for-this-laptop
    volumes: [data:/var/lib/postgresql]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U tasks"]
      interval: 2s
      retries: 15
  migrate:
    build: .
    command: alembic upgrade head
    environment: &env
      DATABASE_URL: postgresql+asyncpg://tasks:made-up-for-this-laptop@db/tasks
      TOKEN_SECRET: made-up-secret-for-this-laptop-only
    depends_on:
      db: { condition: service_healthy }
  api:
    build: .
    environment: *env
    ports: ["8000:8000"]
    depends_on:
      migrate: { condition: service_completed_successfully }
volumes:
  data:
`,
  'Dockerfile': F`FROM python:3.14-slim AS build
COPY --from=ghcr.io/astral-sh/uv:0.12 /uv /bin/uv
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev --no-install-project
COPY src ./src
RUN uv sync --locked --no-dev --no-editable

FROM python:3.14-slim
RUN useradd --system --uid 10001 app
WORKDIR /app
COPY --from=build /app/.venv ./.venv
COPY alembic.ini ./
COPY migrations ./migrations
ENV PATH="/app/.venv/bin:$PATH" PYTHONUNBUFFERED=1
USER app
EXPOSE 8000
CMD ["uvicorn", "tasks.main:app", "--host", "0.0.0.0", "--port", "8000"]
`,
  'examples/running.py': F`"""The whole service with a database file of its own, for trying things out."""
import asyncio
import warnings
from contextlib import contextmanager

from tasks.api import create_app
from tasks.db import Base, connect
from tasks.settings import Settings

warnings.simplefilter("ignore")
from fastapi.testclient import TestClient  # noqa: E402

SETTINGS = Settings("sqlite+aiosqlite:///try.db", "made-up-secret-for-trying-things")


async def _tables():
    engine, _ = connect(SETTINGS.database_url)
    async with engine.begin() as db:
        await db.run_sync(Base.metadata.create_all)
    await engine.dispose()


@contextmanager
def service(*emails):
    """Gives a client, and for each email the headers of a signed-in user."""
    asyncio.run(_tables())
    with TestClient(create_app(SETTINGS)) as client:
        headers = []
        for email in emails:
            account = {"email": email, "password": "made-up-password"}
            client.post("/users", json=account)
            token = client.post("/login", json=account).json()["access_token"]
            headers.append({"Authorization": f"Bearer {token}"})
        yield client, *headers
`,
  'migrations/env.py': F`import asyncio
import os

from alembic import context
from sqlalchemy.ext.asyncio import create_async_engine

from tasks.db import Base


def run(connection):
    context.configure(connection=connection, target_metadata=Base.metadata, render_as_batch=True)
    with context.begin_transaction():
        context.run_migrations()


async def main():
    url = context.config.attributes.get("url") or os.environ["DATABASE_URL"]
    engine = create_async_engine(url)
    async with engine.connect() as connection:
        await connection.run_sync(run)
        await connection.commit()
    await engine.dispose()


asyncio.run(main())
`,
  'migrations/versions/0001_users_and_tasks.py': F`"""users and tasks"""
import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None


def upgrade():
    op.create_table(
        "users",
        sa.Column("id", sa.Integer, nullable=False),
        sa.Column("email", sa.String(254), nullable=False),
        sa.Column("password_hash", sa.String(200), nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_users"),
        sa.UniqueConstraint("email", name="uq_users_email"))
    op.create_table(
        "tasks",
        sa.Column("id", sa.Integer, nullable=False),
        sa.Column("owner_id", sa.Integer, nullable=False),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("status", sa.String(10), nullable=False),
        sa.Column("created_at", sa.DateTime, nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_tasks"),
        sa.ForeignKeyConstraint(["owner_id"], ["users.id"], name="fk_tasks_owner_id_users", ondelete="CASCADE"),
        sa.CheckConstraint("status IN ('todo', 'doing', 'done')", name=op.f("ck_tasks_status")))
    op.create_index("ix_tasks_owner_id_id", "tasks", ["owner_id", "id"])


def downgrade():
    op.drop_table("tasks")
    op.drop_table("users")
`,
  'migrations/versions/0002_task_version.py': F`"""a version number for each task, against lost updates"""
import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"


def upgrade():
    op.add_column("tasks", sa.Column("version", sa.Integer, nullable=False, server_default="1"))


def downgrade():
    op.drop_column("tasks", "version")
`,
  'pyproject.toml': F`[project]
name = "tasks"
version = "1.0.0"
description = "A task service for several users."
requires-python = ">=3.12"
dependencies = [
    "fastapi>=0.121", "uvicorn>=0.40", "sqlalchemy[asyncio]>=2.0", "aiosqlite>=0.22",
    "asyncpg>=0.30", "alembic>=1.16", "pyjwt>=2.10", "argon2-cffi>=25.1",
]

[dependency-groups]
dev = ["pytest>=9", "httpx>=0.28"]

[build-system]
requires = ["uv_build>=0.12.24,<0.13"]
build-backend = "uv_build"

[tool.pytest.ini_options]
testpaths = ["tests"]
filterwarnings = ["ignore:Using .httpx. with"]
`,
  'src/tasks/api.py': F`import logging
import time
import uuid
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import APIRouter, Depends, FastAPI, Query, Request, Response
from fastapi.concurrency import run_in_threadpool
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from tasks.db import User, connect
from tasks.domain import Status, check_move
from tasks.errors import AppError, BadRequest, Conflict, NotFound, NotSignedIn
from tasks.paging import decode_cursor, encode_cursor
from tasks.repository import Tasks, Users
from tasks.schemas import Login, NewTask, Page, Registration, TaskChange, TaskOut, Token, UserOut
from tasks.security import hash_password, make_token, password_matches, read_token
from tasks.settings import Settings

log = logging.getLogger("tasks")
bearer = HTTPBearer(auto_error=False)


async def session(request: Request):
    """One transaction per request: saved if the endpoint succeeds, taken back if it raises."""
    async with request.app.state.sessions.begin() as s:
        yield s


Session = Annotated[AsyncSession, Depends(session, scope="function")]      # commit before the answer leaves


async def current_user(request: Request, s: Session,
                       sent: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]) -> User:
    if sent is None:
        raise NotSignedIn("please sign in")
    user = await Users(s).by_id(read_token(sent.credentials, request.app.state.settings.secret))
    if user is None:
        raise NotSignedIn("the token is not valid, please sign in again")
    return user


def own_tasks(s: Session, user: Annotated[User, Depends(current_user)]) -> Tasks:
    return Tasks(s, user.id)


OwnTasks = Annotated[Tasks, Depends(own_tasks)]
auth = APIRouter(tags=["accounts"])
tasks = APIRouter(prefix="/tasks", tags=["tasks"])
health = APIRouter(prefix="/health", tags=["operation"])


@auth.post("/users", status_code=201)
async def register(new: Registration, s: Session) -> UserOut:
    password_hash = await run_in_threadpool(hash_password, new.password)      # slow on purpose: not on the loop
    return UserOut.model_validate(await Users(s).add(new.email, password_hash))


@auth.post("/login")
async def login(given: Login, s: Session, request: Request) -> Token:
    user = await Users(s).by_email(given.email)
    good = await run_in_threadpool(password_matches, user.password_hash if user else None, given.password)
    if not good:
        raise NotSignedIn("email or password is wrong")
    settings = request.app.state.settings
    return Token(access_token=make_token(user.id, settings.secret, settings.token_minutes))


@tasks.post("", status_code=201)
async def create(new: NewTask, own: OwnTasks, response: Response) -> TaskOut:
    task = await own.add(new.title)
    response.headers["Location"] = f"/tasks/{task.id}"
    return TaskOut.model_validate(task)


@tasks.get("")
async def list_tasks(own: OwnTasks, limit: Annotated[int, Query(ge=1, le=100)] = 20,
                     cursor: str | None = None, status: Status | None = None) -> Page:
    try:
        after = decode_cursor(cursor) if cursor else 0
    except ValueError as error:
        raise BadRequest(str(error)) from None
    items, more = await own.page(limit, after, status)
    return Page(items=[TaskOut.model_validate(t) for t in items], next=encode_cursor(items[-1].id) if more else None)


@tasks.get("/{task_id}")
async def read(task_id: int, own: OwnTasks) -> TaskOut:
    return TaskOut.model_validate(await own.get(task_id))


@tasks.patch("/{task_id}")
async def change(task_id: int, wanted: TaskChange, own: OwnTasks) -> TaskOut:
    values = wanted.model_dump(exclude={"version"}, exclude_none=True)
    if wanted.status is not None:
        check_move(Status((await own.get(task_id)).status), wanted.status)
    return TaskOut.model_validate(await own.change(task_id, wanted.version, **values))


@tasks.delete("/{task_id}", status_code=204)
async def remove(task_id: int, own: OwnTasks) -> None:
    await own.remove(task_id)


@health.get("/live")
async def live() -> dict[str, str]:
    return {"status": "ok"}


@health.get("/ready")
async def ready(s: Session) -> dict[str, str]:
    await s.execute(text("SELECT 1"))
    return {"status": "ok"}


STATUS = {NotFound: 404, Conflict: 409, NotSignedIn: 401, BadRequest: 400}


def problem(status: int, title: str, **more) -> JSONResponse:
    headers = {"WWW-Authenticate": "Bearer"} if status == 401 else None
    return JSONResponse({"title": title, "status": status, **more}, status, headers, "application/problem+json")


async def app_error(request: Request, error: AppError) -> JSONResponse:
    return problem(STATUS[type(error)], str(error))


async def invalid(request: Request, error: RequestValidationError) -> JSONResponse:
    # not error["input"]: it would send a mistyped password back, and into the logs of others
    errors = [{"field": ".".join(map(str, e["loc"][1:])), "message": e["msg"]} for e in error.errors()]
    return problem(422, "the request is not valid", errors=errors)


async def log_request(request: Request, call_next):
    number, start = uuid.uuid4().hex[:12], time.perf_counter()
    response = await call_next(request)
    response.headers["X-Request-ID"] = number
    log.info("%s %s %s %d %.0f ms", number, request.method, request.url.path, response.status_code,
             (time.perf_counter() - start) * 1000)
    return response


def create_app(settings: Settings) -> FastAPI:
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        engine, app.state.sessions = connect(settings.database_url)
        yield
        await engine.dispose()

    app = FastAPI(title="Tasks", version="1.0.0", lifespan=lifespan)
    app.state.settings = settings
    for router in (auth, tasks, health):
        app.include_router(router)
    app.add_exception_handler(AppError, app_error)
    app.add_exception_handler(RequestValidationError, invalid)
    app.middleware("http")(log_request)
    return app
`,
  'src/tasks/db.py': F`from datetime import UTC, datetime

from sqlalchemy import CheckConstraint, ForeignKey, Index, MetaData, String, event
from sqlalchemy.ext.asyncio import AsyncEngine, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention={       # Alembic needs names to change a constraint later
        "ix": "ix_%(table_name)s_%(column_0_name)s", "uq": "uq_%(table_name)s_%(column_0_name)s",
        "ck": "ck_%(table_name)s_%(constraint_name)s", "pk": "pk_%(table_name)s",
        "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s"})


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(254), unique=True)
    password_hash: Mapped[str] = mapped_column(String(200))


class Task(Base):
    __tablename__ = "tasks"
    __table_args__ = (CheckConstraint("status IN ('todo', 'doing', 'done')", name="status"),
                      Index("ix_tasks_owner_id_id", "owner_id", "id"))
    id: Mapped[int] = mapped_column(primary_key=True)
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    title: Mapped[str] = mapped_column(String(200))
    status: Mapped[str] = mapped_column(String(10), default="todo")
    version: Mapped[int] = mapped_column(default=1)
    created_at: Mapped[datetime] = mapped_column(default=lambda: datetime.now(UTC).replace(tzinfo=None))


def connect(url: str) -> tuple[AsyncEngine, async_sessionmaker]:
    engine = create_async_engine(url)
    if engine.dialect.name == "sqlite":           # SQLite checks foreign keys only when asked to
        event.listen(engine.sync_engine, "connect", lambda db, _: db.execute("PRAGMA foreign_keys = ON"))
    return engine, async_sessionmaker(engine, expire_on_commit=False)
`,
  'src/tasks/domain.py': F`"""The rules about the state of a task. Standard library only."""
from enum import StrEnum

from tasks.errors import Conflict


class Status(StrEnum):
    TODO = "todo"
    DOING = "doing"
    DONE = "done"


_NEXT = {
    Status.TODO: {Status.DOING, Status.DONE},
    Status.DOING: {Status.TODO, Status.DONE},
    Status.DONE: {Status.TODO},
}


def check_move(old: Status, new: Status) -> None:
    if new != old and new not in _NEXT[old]:
        raise Conflict(f"a task cannot go from {old} to {new}")
`,
  'src/tasks/errors.py': F`class AppError(Exception):
    """What the client asked for is not possible. The message is meant for the client."""


class NotFound(AppError):
    pass


class Conflict(AppError):
    pass


class NotSignedIn(AppError):
    pass


class BadRequest(AppError):
    pass
`,
  'src/tasks/main.py': F`"""uvicorn tasks.main:app"""
import logging
import os

from tasks.api import create_app
from tasks.settings import Settings

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
app = create_app(Settings.from_env(os.environ))
`,
  'src/tasks/paging.py': F`"""A cursor says where the last page ended. Clients send it back and do not look inside."""
from base64 import urlsafe_b64decode, urlsafe_b64encode


def encode_cursor(last_id: int) -> str:
    return urlsafe_b64encode(f"id:{last_id}".encode()).decode().rstrip("=")


def decode_cursor(text: str) -> int:
    try:
        kind, _, number = urlsafe_b64decode(text + "=" * (-len(text) % 4)).decode().partition(":")
        if kind == "id" and number.isascii() and number.isdigit():
            return int(number)
    except ValueError:
        pass
    raise ValueError("this is not a cursor of ours")
`,
  'src/tasks/repository.py': F`"""All SQL of the service. Every query about tasks asks for the owner."""
from sqlalchemy import delete, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from tasks.db import Task, User
from tasks.errors import Conflict, NotFound


class Users:
    def __init__(self, session: AsyncSession):
        self._session = session

    async def add(self, email: str, password_hash: str) -> User:
        user = User(email=email, password_hash=password_hash)
        self._session.add(user)
        try:
            await self._session.flush()
        except IntegrityError:
            raise Conflict("this email address is already registered") from None
        return user

    async def by_email(self, email: str) -> User | None:
        return await self._session.scalar(select(User).where(User.email == email))

    async def by_id(self, user_id: int) -> User | None:
        return await self._session.get(User, user_id)


class Tasks:
    def __init__(self, session: AsyncSession, owner_id: int):
        self._session = session
        self._owner_id = owner_id

    async def add(self, title: str) -> Task:
        task = Task(owner_id=self._owner_id, title=title)
        self._session.add(task)
        await self._session.flush()
        return task

    async def get(self, task_id: int) -> Task:
        task = await self._session.scalar(
            select(Task).where(Task.id == task_id, Task.owner_id == self._owner_id))
        if task is None:
            raise NotFound(f"there is no task {task_id}")
        return task

    async def page(self, limit: int, after: int = 0, status: str | None = None) -> tuple[list[Task], bool]:
        """Up to limit tasks with an id above after, and whether more follow."""
        query = select(Task).where(Task.owner_id == self._owner_id, Task.id > after)
        if status is not None:
            query = query.where(Task.status == status)
        rows = list(await self._session.scalars(query.order_by(Task.id).limit(limit + 1)))
        return rows[:limit], len(rows) > limit

    async def change(self, task_id: int, version: int, **values) -> Task:
        """Writes only if nobody else has written since version was read."""
        done = await self._session.execute(
            update(Task).where(Task.id == task_id, Task.owner_id == self._owner_id, Task.version == version)
            .values(**values, version=version + 1))
        if done.rowcount == 0:
            await self.get(task_id)                    # not there at all: NotFound
            raise Conflict("somebody else has changed this task, please load it again")
        task = await self.get(task_id)
        await self._session.refresh(task)
        return task

    async def remove(self, task_id: int) -> None:
        done = await self._session.execute(
            delete(Task).where(Task.id == task_id, Task.owner_id == self._owner_id))
        if done.rowcount == 0:
            raise NotFound(f"there is no task {task_id}")
`,
  'src/tasks/schemas.py': F`"""What goes over the wire. Separate from the tables: a new column is not public by accident."""
from datetime import datetime
from typing import Annotated

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, StringConstraints

from tasks.domain import Status

Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
Email = Annotated[str, StringConstraints(strip_whitespace=True, max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$"),
                  AfterValidator(str.lower)]


class In(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Registration(In):
    email: Email
    password: Annotated[str, Field(min_length=12, max_length=128)]


class Login(In):
    email: Email
    password: Annotated[str, Field(max_length=128)]


class NewTask(In):
    title: Title


class TaskChange(In):
    version: int
    title: Title | None = None
    status: Status | None = None


class Out(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class UserOut(Out):
    id: int
    email: str


class TaskOut(Out):
    id: int
    title: str
    status: Status
    version: int
    created_at: datetime


class Page(BaseModel):
    items: list[TaskOut]
    next: str | None = None


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
`,
  'src/tasks/security.py': F`from datetime import UTC, datetime, timedelta

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

from tasks.errors import NotSignedIn

_hasher = PasswordHasher()
_NOBODY = _hasher.hash("nobody has this password")      # checked when the email is unknown: takes the same time


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def password_matches(password_hash: str | None, password: str) -> bool:
    try:
        return _hasher.verify(password_hash or _NOBODY, password) and password_hash is not None
    except (VerificationError, InvalidHashError):
        return False


def make_token(user_id: int, secret: str, minutes: int, now: datetime | None = None) -> str:
    now = now or datetime.now(UTC)
    claims = {"sub": str(user_id), "iat": now, "exp": now + timedelta(minutes=minutes)}
    return jwt.encode(claims, secret, algorithm="HS256")


def read_token(token: str, secret: str) -> int:
    try:
        claims = jwt.decode(token, secret, algorithms=["HS256"], options={"require": ["sub", "exp"]})
        return int(claims["sub"])
    except (jwt.InvalidTokenError, ValueError):
        raise NotSignedIn("the token is not valid, please sign in again") from None
`,
  'src/tasks/settings.py': F`from collections.abc import Mapping
from dataclasses import dataclass, field
from typing import Self


@dataclass(frozen=True, slots=True)
class Settings:
    database_url: str
    secret: str = field(repr=False)            # never in a log line
    token_minutes: int = 30

    @classmethod
    def from_env(cls, env: Mapping[str, str]) -> Self:
        """Stops the start of the program when something is missing, and names all of it."""
        missing = [name for name in ("DATABASE_URL", "TOKEN_SECRET") if not env.get(name)]
        if missing:
            raise RuntimeError(f"missing environment variables: {', '.join(missing)}")
        if len(env["TOKEN_SECRET"].encode()) < 32:
            raise RuntimeError("TOKEN_SECRET needs at least 32 bytes")
        return cls(env["DATABASE_URL"], env["TOKEN_SECRET"], int(env.get("TOKEN_MINUTES", "30")))
`,
  'tests/conftest.py': F`from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient

from tasks.api import create_app
from tasks.settings import Settings

ROOT = Path(__file__).parents[1]


@pytest.fixture
def database(tmp_path):
    """A fresh file, built by the same migrations as the real database."""
    config = Config(ROOT / "alembic.ini")
    config.attributes["url"] = f"sqlite+aiosqlite:///{(tmp_path / 'test.db').as_posix()}"
    command.upgrade(config, "head")
    return config


@pytest.fixture
def client(database):
    settings = Settings(database.attributes["url"], "made-up-secret-for-the-tests-only")
    with TestClient(create_app(settings)) as c:
        yield c


@pytest.fixture
def sign_in(client):
    def _sign_in(email):
        account = {"email": email, "password": "made-up-password"}
        assert client.post("/users", json=account).status_code == 201
        token = client.post("/login", json=account).json()["access_token"]
        return {"Authorization": f"Bearer {token}"}
    return _sign_in
`,
  'tests/test_api.py': F`import logging

from alembic import command


def test_models_and_migrations_agree(database):
    command.check(database)


def test_migrations_can_go_back(database):
    command.downgrade(database, "base")
    command.upgrade(database, "head")


def test_life_of_a_task(client, sign_in):
    maya = sign_in("maya@example.com")
    made = client.post("/tasks", json={"title": "  write tests "}, headers=maya)
    assert (made.status_code, made.headers["location"]) == (201, "/tasks/1")
    assert (made.json()["title"], made.json()["status"], made.json()["version"]) == ("write tests", "todo", 1)
    changed = client.patch("/tasks/1", json={"version": 1, "status": "done"}, headers=maya)
    assert (changed.status_code, changed.json()["status"], changed.json()["version"]) == (200, "done", 2)
    assert client.patch("/tasks/1", json={"version": 2, "status": "doing"}, headers=maya).status_code == 409
    assert client.delete("/tasks/1", headers=maya).status_code == 204
    assert client.get("/tasks/1", headers=maya).status_code == 404


def test_the_second_writer_is_told(client, sign_in):
    maya = sign_in("maya@example.com")
    client.post("/tasks", json={"title": "plan"}, headers=maya)
    first = client.patch("/tasks/1", json={"version": 1, "title": "plan A"}, headers=maya)
    second = client.patch("/tasks/1", json={"version": 1, "title": "plan B"}, headers=maya)
    assert (first.status_code, second.status_code) == (200, 409)
    assert client.get("/tasks/1", headers=maya).json()["title"] == "plan A"


def test_other_people_see_nothing(client, sign_in):
    maya, ravi = sign_in("maya@example.com"), sign_in("ravi@example.com")
    client.post("/tasks", json={"title": "secret"}, headers=maya)
    assert client.get("/tasks", headers=ravi).json() == {"items": [], "next": None}
    for call in (client.get("/tasks/1", headers=ravi), client.delete("/tasks/1", headers=ravi),
                 client.patch("/tasks/1", json={"version": 1, "title": "x"}, headers=ravi)):
        assert call.status_code == 404


def test_pages(client, sign_in):
    maya = sign_in("maya@example.com")
    for n in range(5):
        client.post("/tasks", json={"title": f"task {n}"}, headers=maya)
    seen, cursor, pages = [], None, 0
    while pages == 0 or cursor:
        page = client.get("/tasks", params={"limit": 2, **({"cursor": cursor} if cursor else {})}, headers=maya).json()
        seen += [t["id"] for t in page["items"]]
        cursor, pages = page["next"], pages + 1
    assert (seen, pages) == ([1, 2, 3, 4, 5], 3)
    assert client.get("/tasks?cursor=abc", headers=maya).status_code == 400


def test_signing_in(client, sign_in):
    maya = sign_in("Maya@Example.com")
    assert client.get("/tasks", headers=maya).status_code == 200
    wrong = client.post("/login", json={"email": "maya@example.com", "password": "wrong"})
    nobody = client.post("/login", json={"email": "nobody@example.com", "password": "wrong"})
    assert wrong.status_code == nobody.status_code == 401
    assert wrong.json() == nobody.json()
    again = client.post("/users", json={"email": "maya@example.com", "password": "made-up-password"})
    assert again.status_code == 409
    nothing = client.get("/tasks")
    assert (nothing.status_code, nothing.headers["www-authenticate"]) == (401, "Bearer")


def test_an_invalid_request_does_not_repeat_the_password(client):
    answer = client.post("/users", json={"email": "maya@example.com", "password": "hunter2"})
    assert answer.status_code == 422
    assert answer.headers["content-type"] == "application/problem+json"
    assert answer.json()["errors"][0]["field"] == "password"
    assert "hunter2" not in answer.text


def test_health_and_log(client, caplog):
    with caplog.at_level(logging.INFO, "tasks"):
        answer = client.get("/health/ready")
    assert answer.json() == {"status": "ok"}
    assert answer.headers["x-request-id"] in caplog.text
`,
  'tests/test_units.py': F`from datetime import UTC, datetime

import jwt
import pytest

from tasks.domain import Status, check_move
from tasks.errors import Conflict, NotSignedIn
from tasks.paging import decode_cursor, encode_cursor
from tasks.security import hash_password, make_token, password_matches, read_token
from tasks.settings import Settings

SECRET = "made-up-secret-for-the-tests-only"


def test_moves():
    check_move(Status.TODO, Status.DOING)
    check_move(Status.DONE, Status.DONE)
    with pytest.raises(Conflict):
        check_move(Status.DONE, Status.DOING)


@pytest.mark.parametrize("text", ["", "abc", "äöü", "aWQ6eA", "aWQ6LTE"])
def test_foreign_cursors(text):
    assert decode_cursor(encode_cursor(42)) == 42
    with pytest.raises(ValueError):
        decode_cursor(text)


def test_passwords():
    stored = hash_password("made-up-password")
    assert stored.startswith("$argon2id$") and "made-up" not in stored
    assert password_matches(stored, "made-up-password")
    assert not password_matches(stored, "another password")
    assert not password_matches(None, "nobody has this password")


def test_tokens():
    assert read_token(make_token(7, SECRET, 30), SECRET) == 7
    old = make_token(7, SECRET, 30, now=datetime(2020, 1, 1, tzinfo=UTC))
    foreign = make_token(7, "another made-up secret of 32 bytes", 30)
    unsigned = jwt.encode({"sub": "7", "exp": 9999999999}, None, algorithm="none")
    for bad in (old, foreign, unsigned, "x.y.z"):
        with pytest.raises(NotSignedIn):
            read_token(bad, SECRET)


def test_settings():
    with pytest.raises(RuntimeError, match="DATABASE_URL, TOKEN_SECRET"):
        Settings.from_env({})
    good = Settings.from_env({"DATABASE_URL": "sqlite+aiosqlite://", "TOKEN_SECRET": SECRET})
    assert SECRET not in repr(good)
`,
};

// hole(file, from, to, text): the file with the part from `from` up to and including `to` replaced: the starter of a task
const hole = (f, from, to, text) => { const s = files[f], a = s.indexOf(from), b = s.indexOf(to, a); if (a < 0 || b < 0) throw Error(`hole: ${f}: ${from}`); return s.slice(0, a) + text + s.slice(b + to.length); };
const part = (f, from, to) => { const s = files[f], a = s.indexOf(from), b = to ? s.indexOf(to, a) : s.length; if (a < 0 || b < 0) throw Error(`part: ${f}: ${from}`); return s.slice(a, b).trim(); };
const SET = 'src/tasks/settings.py', ERR = 'src/tasks/errors.py', DOM = 'src/tasks/domain.py', PAG = 'src/tasks/paging.py', DB = 'src/tasks/db.py', REP = 'src/tasks/repository.py', SEC = 'src/tasks/security.py', SCH = 'src/tasks/schemas.py', API = 'src/tasks/api.py', RUN = 'examples/running.py';
const ALL = [SET, ERR, DOM, PAG, DB, REP, SEC, SCH, API, RUN], LIB = 'FastAPI, SQLAlchemy, PyJWT, Argon2', SA = 'SQLAlchemy and aiosqlite';
// a database in memory for the hidden tests of the repository
const MEM = `import asyncio
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from tasks.db import Base
from tasks.errors import Conflict, NotFound
from tasks.repository import Tasks, Users
async def main():
    engine = create_async_engine("sqlite+aiosqlite://")
    async with engine.begin() as db:
        await db.run_sync(Base.metadata.create_all)
    async with async_sessionmaker(engine, expire_on_commit=False)() as s:
        maya = (await Users(s).add("maya@example.com", "x")).id
        ravi = (await Users(s).add("ravi@example.com", "x")).id
        await story(s, Tasks(s, maya), Tasks(s, ravi))
    await engine.dispose()
async def raised(kind, call, what):
    try:
        await call
    except kind:
        return check(True, what)
    check(False, f"{what}: expected {kind.__name__}")
`;

const steps = [
  { ph: 'The problem', n: 'Many people', tag: 'SETUP', h: 'The list leaves the laptop',
    p: ['Maya’s team wants a shared tool for tasks: a web page, a phone app and a script will use it. Nobody gets the database itself. They talk to a **service** over HTTP, and the service decides who may do what.',
      'Compared with the expense tracker three things are new. Many requests run **at the same time**. Each one has to **prove who is asking**. And other programs depend on the shape of the answers, so we cannot change it as we like.'],
    c: ['key', 'A command line tool trusts its user. A service trusts nobody, not even its own web page.'], m: ['0', 'none', '0', 'nowhere'] },
  { ph: 'The problem', n: 'The finished service', h: 'A conversation with the service',
    p: ['This program starts the finished service in the same process and talks to it. Maya creates a task, changes it, and Ravi asks for it. Look at the last two answers: Ravi does not learn that task 1 exists, and a broken request says which field is wrong.'],
    code: { name: 'talk.py', lib: LIB, given: ALL, src: 'from examples.running import service\n\n\ndef show(answer):\n    body = answer.json()\n    body.pop("created_at", None)\n    print(answer.status_code, body)\n\n\nwith service("maya@example.com", "ravi@example.com") as (http, maya, ravi):\n    show(http.post("/tasks", json={"title": "write the report"}, headers=maya))\n    show(http.patch("/tasks/1", json={"version": 1, "status": "doing"}, headers=maya))\n    show(http.get("/tasks/1", headers=ravi))\n    show(http.post("/tasks", json={"titel": "typo"}, headers=maya))', out: "201 {'id': 1, 'title': 'write the report', 'status': 'todo', 'version': 1}\n200 {'id': 1, 'title': 'write the report', 'status': 'doing', 'version': 2}\n404 {'title': 'there is no task 1', 'status': 404}\n422 {'title': 'the request is not valid', 'status': 422, 'errors': [{'field': 'title', 'message': 'Field required'}, {'field': 'titel', 'message': 'Extra inputs are not permitted'}]}" },
    learn: [['b', 'fastapi-internals'], ['h', 'fast', 'first-app']] },
  { ph: 'The problem', n: 'Addresses', h: 'How does a client finish a task?',
    p: ['In HTTP the address names a **thing**, and the method says what happens to it. Good addresses stay the same for years, also when the program behind them changes.'],
    task: { k: 'mcq', q: 'Which request fits best for “task 7 is done”?', opts: ['PATCH /tasks/7 with {"status": "done"}', 'GET /tasks/7/finish', 'POST /finishTask?id=7', 'PUT /tasks with {"id": 7, "status": "done"}'], ans: 0,
      why: { 1: 'GET must not change anything. A browser that loads links in advance would finish tasks.', 2: 'It works, but each new action gets a name of its own, and clients have to learn them all.', 3: 'PUT replaces the thing at the address, and that is the whole list here.' },
      learn: [['h', 'rest', 'resources-uris'], ['h', 'rest', 'http-methods']], hint: 'One task is the thing. Which method means “change a part of it”?',
      answer: '`PATCH /tasks/7` with the fields that change. The whole interface needs few addresses: `/users`, `/login`, `/tasks`, `/tasks/{id}`, and two for the operators. If an action has rules of its own (paying, sending), an own address such as `POST /orders/7/payment` is fine.' } },
  { ph: 'The problem', n: 'The files', h: 'The same layers, a new outside',
    p: ['`domain`, `paging` and `settings` are pure Python. `repository` contains all SQL. `security` knows passwords and tokens. `schemas` describes what travels over the wire, and `api` joins everything to HTTP. The imports point from `api` inwards, never back.'],
    table: [['File', 'Knows about'], ['`domain.py`, `paging.py`', 'rules; nothing else'], ['`db.py`, `repository.py`', 'tables and SQL'], ['`security.py`', 'hashes and tokens'], ['`schemas.py`', 'JSON in and out'], ['`api.py`', 'HTTP'], ['`main.py`', 'the environment of the process']],
    learn: [['b', 'fastapi-large-apps'], ['b', 'layered-hexagonal']] },

  { ph: 'Rules and settings', n: 'Allowed moves', h: 'From done to doing?',
    p: ['A finished task can be opened again, and then it is `todo`. It cannot jump straight to `doing`, because the team counts how often work is reopened. Sending the state it already has is fine: a client may repeat a request when the answer got lost.'],
    task: { k: 'code', q: 'Write `check_move(old, new)`. Use the table `_NEXT`. A forbidden move raises `Conflict`; staying in the same state is allowed.',
      learn: [['b', 'enums-deep'], ['b', 'dp-state']], hint: 'One `if` is enough: the states differ **and** the new one is not in the set of the old one.',
      answer: 'The rule is data: a table that anybody can read and compare with the picture on the wall. A chain of `if` would hide the one forbidden move. `StrEnum` members are strings, so they go into JSON and into the database without conversion.',
      code: { at: DOM, given: [ERR], starter: hole(DOM, '    if new != old', 'to {new}")', '    return None'), solution: files[DOM],
        tests: `from tasks.domain import Status, check_move
from tasks.errors import Conflict
allowed = {("todo", "doing"), ("todo", "done"), ("doing", "todo"), ("doing", "done"), ("done", "todo")}
for old in Status:
    for new in Status:
        if old == new or (old, new) in allowed:
            check(check_move(old, new) is None, f"{old} to {new} is allowed")
        else:
            fails(Conflict, lambda: check_move(old, new), f"{old} to {new} is refused")` } } },
  { ph: 'Rules and settings', n: 'Settings', h: 'Stop at the start, not at the first login',
    p: ['The address of the database and the secret for the tokens differ between laptop, test and production, so they come from environment variables. If one is missing, the service must not start at all. Otherwise it looks healthy and fails hours later, at the first login.'],
    task: { k: 'code', q: 'Write `Settings.from_env(env)`. `DATABASE_URL` and `TOKEN_SECRET` are needed; one `RuntimeError` names **all** that are missing. A secret of fewer than 32 bytes is refused. `TOKEN_MINUTES` is optional, default 30.',
      learn: [['b', 'secrets-python'], ['b', 'argparse-config']], hint: 'Collect the missing names in a list first. Then look at the length of the secret, without printing it.',
      answer: 'Naming all missing variables at once saves a round of restarts. The message about the secret does not contain it, and `field(repr=False)` keeps it out of `print(settings)` and of tracebacks that show locals. 32 bytes is the size of the hash in HS256; RFC 7518 asks for at least that.',
      code: { at: SET, given: [ERR], starter: hole(SET, '        missing = [', '"30")))', '        return cls(env["DATABASE_URL"], env.get("TOKEN_SECRET", "secret"))'), solution: files[SET],
        tests: `from tasks.settings import Settings
good = {"DATABASE_URL": "sqlite+aiosqlite://", "TOKEN_SECRET": "made-up-secret-for-the-tests-only"}
s = Settings.from_env(good)
same((s.database_url, s.token_minutes), ("sqlite+aiosqlite://", 30), "values and default")
same(Settings.from_env(good | {"TOKEN_MINUTES": "5"}).token_minutes, 5, "a number, not text")
error = fails(RuntimeError, lambda: Settings.from_env({}), "nothing is set")
check("DATABASE_URL" in str(error) and "TOKEN_SECRET" in str(error), "the message names both")
fails(RuntimeError, lambda: Settings.from_env(good | {"DATABASE_URL": ""}), "empty counts as missing")
error = fails(RuntimeError, lambda: Settings.from_env(good | {"TOKEN_SECRET": "tooshort"}), "a short secret")
check("tooshort" not in str(error), "the message does not show the secret")
check(good["TOKEN_SECRET"] not in repr(s), "neither does repr")` } }, m: ['0', 'none', '0', 'nowhere'] },

  { ph: 'The database', n: 'Tables', h: 'Two tables, described in Python',
    p: ['`Mapped[int]` and `mapped_column` describe the columns. The index on `(owner_id, id)` is made for our most frequent question: “the next tasks of this user”. The unique email is a rule only the database can keep, because two registrations can arrive in the same millisecond.',
      'The `naming_convention` looks like decoration. Without it some constraints have no name, and a later migration cannot say which one it wants to change.'],
    code: { file: DB, lib: SA }, learn: [['b', 'orm-mapping'], ['h', 'sql', 'composite-covering']], m: ['0', 'tables', '0', 'nowhere'] },
  { ph: 'The database', n: 'Why async', h: 'What does async buy us here?',
    p: ['A request to `/tasks` spends a few microseconds in our code and some milliseconds waiting for the database. With `await` the event loop serves other requests during that time.'],
    task: { k: 'mcq', q: 'A colleague expects that `async` makes each single query faster. What is right?', opts: ['One query takes as long as before, but one process can wait for many', 'Each query is faster, because asyncio uses several cores', 'Queries of one session now run in parallel', 'Only the first query of a request becomes faster'], ans: 0,
      why: { 1: 'An event loop runs in one thread on one core.', 2: 'An `AsyncSession` may be used by one task at a time. Sharing it is an error.', 3: 'The database does the same work for each of them.' },
      learn: [['b', 'sqlalchemy-async'], ['b', 'sync-async-threadpool']], hint: 'Who does the work while we wait, and what does our process do meanwhile?',
      answer: '`async` is about **waiting**, not about computing. It helps with many slow connections at once. The price: everything on the way has to be async, and one blocking call stops everybody. With a few users a plain `def` with a normal session would be just as good.' } },
  { ph: 'The database', n: 'First migration', h: 'The schema has a history',
    p: ['In project 1 we kept a list of steps and a number in the file. Alembic is the same idea for a team: each step is a file with `upgrade` and `downgrade`, it knows its predecessor, and the table `alembic_version` stores how far a database is.',
      '`alembic revision --autogenerate` writes a first version of such a file by comparing the models with a database. Always read it: it sees a renamed column as “one deleted, one new”.'],
    code: { run: ['alembic history', 'alembic upgrade 0001', 'alembic current', 'alembic upgrade head', 'alembic current', 'alembic check'], out: "$ alembic history\n0001 -> 0002 (head), a version number for each task, against lost updates\n<base> -> 0001, users and tasks\n$ alembic upgrade 0001\n$ alembic current\n0001\n$ alembic upgrade head\n$ alembic current\n0002 (head)\n$ alembic check\nNo new upgrade operations detected." },
    learn: [['b', 'alembic-deep'], ['h', 'fast', 'alembic-migrations']], m: ['0', 'migrations', '0', 'nowhere'] },
  { ph: 'The database', n: 'A new column', h: 'The table already has 10,000 rows',
    p: ['Later each task gets a `version`. The model says `Mapped[int]`, so the column is NOT NULL. In Python the default is `default=1`. The migration was tested with an empty database and worked.'],
    task: { k: 'mcq', q: 'Why does the migration need `server_default="1"`?', opts: ['The existing rows need a value, and default=1 only works for inserts from Python', 'Without it Alembic cannot find the column again later', 'The database checks server_default faster than NOT NULL', 'Python defaults are forbidden in columns that are NOT NULL'], ans: 0,
      why: { 1: 'Alembic finds columns by their name.', 2: 'The two do different things.', 3: 'They are allowed, and new tasks use this one.' },
      learn: [['b', 'alembic-deep'], ['h', 'sql', 'constraints-keys']], hint: 'What should stand in the new column of row 1, which was written last month?',
      answer: 'Adding a NOT NULL column without a default fails as soon as there are rows; with an empty table it works, in SQLite and in PostgreSQL. `default=1` is applied by SQLAlchemy when **it** inserts. Test migrations with data in the tables; the empty database is the one case that never happens in production.' } },
  { ph: 'The database', n: 'Only my tasks', h: 'The owner is part of the question',
    p: ['The most common hole in web services is simple: the login is checked, the task is loaded by its number, and nobody compares the owner. `GET /tasks/8` then shows somebody else’s task. So `Tasks` is created **with** the owner, and each query asks for both.'],
    task: { k: 'code', q: 'Write `Tasks.get(task_id)`. It returns the task if it exists **and** belongs to `self._owner_id`. Otherwise it raises `NotFound`.',
      learn: [['b', 'authorization-python'], ['b', 'orm-queries']], hint: '`select(Task).where(Task.id == task_id, Task.owner_id == self._owner_id)`, and `await self._session.scalar(...)` gives the object or `None`.',
      answer: 'Both conditions stand in the same query. A check afterwards (`if task.owner_id != …`) also works, until somebody writes the next method and forgets it. With the owner in the constructor there is no method for “any task”, so the mistake has no place to happen. OWASP lists this hole as API1, Broken Object Level Authorization.',
      code: { at: REP, lib: SA, given: [ERR, DB], starter: hole(REP, '        task = await self._session.scalar(\n            select(Task)', 'return task', '        return await self._session.get(Task, task_id)'), solution: files[REP],
        tests: MEM + `async def story(s, maya, ravi):
    task = await maya.add("secret")
    same((await maya.get(task.id)).title, "secret", "the owner gets it")
    await raised(NotFound, ravi.get(task.id), "somebody else")
    await raised(NotFound, maya.get(99), "a number that does not exist")
asyncio.run(main())` } } },
  { ph: 'The database', n: '403 or 404', h: 'What does Ravi hear about Maya’s task?',
    p: ['Ravi is signed in and asks for `/tasks/1`, which belongs to Maya. HTTP has two candidates: 403 “you may not” and 404 “there is no such thing”.'],
    task: { k: 'mcq', q: 'Why does our service answer 404?', opts: ['403 would tell him that task 1 exists', '403 is only meant for people who are not signed in', '404 is cheaper, because no query is needed', 'Browsers show a login window for 403'], ans: 0,
      why: { 1: 'That is 401. 403 means: I know you, and you may not.', 2: 'The query is the same in both cases.', 3: 'A login window comes with 401 and the method Basic.' },
      learn: [['h', 'rest', 'client-errors'], ['b', 'authorization-python']], hint: 'What could he learn by trying the numbers 1 to 10,000?',
      answer: 'With 403 he could count how many tasks exist and which numbers are used. For a private thing 404 says: not for you, and not even whether it is there. If he may **know** about it, as in a shared project where he can read but not write, 403 is the more helpful answer.' } },

  { ph: 'Lists and conflicts', n: 'Pages', h: 'Page 2 shows a task twice',
    p: ['Ravi reads his tasks in pages of 20 with `LIMIT 20 OFFSET 20`, newest first. While he reads page 1, somebody adds a task. Everything moves down by one place.'],
    task: { k: 'mcq', q: 'What does “all tasks with an id after the last one I saw” solve that OFFSET does not?', opts: ['A new or deleted row does not shift the next page', 'The client can jump straight to page 50', 'The total number of pages comes with each answer', 'It works without any index'], ans: 0,
      why: { 1: 'That is exactly what it gives up.', 2: 'Counting stays a separate, expensive query.', 3: 'It lives from the index; without one it is no better.' },
      learn: [['h', 'rest', 'pagination'], ['h', 'fast', 'pagination-performance']], hint: 'OFFSET counts rows from the start, each time anew. What does an id refer to?',
      answer: 'The place is tied to a row and not to a count. It is also fast: with the index on `(owner_id, id)` the database jumps to the spot, while OFFSET 100,000 reads 100,000 rows and throws them away. The price: no jumping, only “next”.' } },
  { ph: 'Lists and conflicts', n: 'The cursor', h: 'A bookmark that nobody has to understand',
    p: ['The client gets the place as a short text, the cursor, and sends it back. It is not secret, only **opaque**: if we sort by date one day, the content changes and the clients do not. But it comes back from outside, so anything can stand in it.'],
    task: { k: 'code', q: 'Write `decode_cursor(text)`. It gives back the id from `encode_cursor`. Everything else raises `ValueError`, whatever it is: no other exception may come out.',
      learn: [['b', 'bytes-memoryview'], ['b', 'safe-input']], hint: 'Base64 needs its `=` signs back: `"=" * (-len(text) % 4)`. Broken base64 and broken UTF-8 both raise subclasses of `ValueError`. Then look at `id:` and the digits.',
      answer: 'Without the check `-6` or a word would reach the query. An exception of another type would become a 500, and “the server is broken” is the wrong answer to a wrong request. `isascii()` is there because `"²".isdigit()` is true and `int("²")` fails.',
      code: { at: PAG, given: [], starter: hole(PAG, '    try:\n', 'cursor of ours")', '    return int(urlsafe_b64decode(text).decode()[3:])'), solution: files[PAG],
        tests: `from base64 import urlsafe_b64encode
from tasks.paging import decode_cursor, encode_cursor
for n in (1, 42, 999, 123456789):
    same(decode_cursor(encode_cursor(n)), n, f"{n} there and back")
def made(text):
    return urlsafe_b64encode(text.encode()).decode().rstrip("=")
for text in ("", "abc", "äöü", "====", made("id:-6"), made("id:"), made("id:x"), made("no:7"), made("id:²")):
    fails(ValueError, lambda: decode_cursor(text), f"{text!r} is refused")` } } },
  { ph: 'Lists and conflicts', n: 'One more row', h: 'Is there a next page?',
    p: ['The answer says `"next": null` when the list ends. Counting all rows for that would cost more than the page itself. There is a small trick: ask for one row more than you need.'],
    task: { k: 'code', q: 'Write `Tasks.page(limit, after=0, status=None)`: up to `limit` tasks of the owner with an id above `after`, in the order of the ids, only those with `status` if it is given, and whether more follow.',
      learn: [['b', 'orm-queries'], ['h', 'sql', 'composite-covering']], hint: 'Ask with `.limit(limit + 1)`. If that many come back, there is a next page; return only the first `limit`.',
      answer: 'A statement in SQLAlchemy is an object that each call extends, so the optional filter is one more `where`. `ORDER BY` is not decoration: without it the database may return any rows, and “after id 20” has no meaning.',
      code: { at: REP, lib: SA, given: [ERR, DB], starter: hole(REP, '        query = select(Task).where(Task.owner_id', 'len(rows) > limit', '        rows = list(await self._session.scalars(select(Task).limit(limit)))\n        return rows, False'), solution: files[REP],
        tests: MEM + `async def story(s, maya, ravi):
    for n in range(5):
        await maya.add(f"task {n}")
        await ravi.add("other")
    first, more = await maya.page(2)
    same(([t.title for t in first], more), (["task 0", "task 1"], True), "the first page")
    rest, more = await maya.page(3, after=first[-1].id)
    same(([t.title for t in rest], more), (["task 2", "task 3", "task 4"], False), "the last page is exactly full")
    await maya.change(rest[0].id, 1, status="done")
    done, more = await maya.page(20, status="done")
    same(([t.title for t in done], more), (["task 2"], False), "only finished tasks")
asyncio.run(main())` } } },
  { ph: 'Lists and conflicts', n: 'Lost update', tag: 'PROBLEM', h: 'Two people, one task, one change lost',
    p: ['Maya and Ravi’s script load the same task of a shared account. Both change it, both save. The second save wins, and the first one disappears without a message. Transactions alone do not help: each of the two is correct on its own.',
      'So each task carries a **version**. Whoever writes says which version they have read. If it is no longer the current one, the answer is 409, and the client loads the task again and decides.'],
    code: { name: 'two_writers.py', lib: LIB, given: ALL, src: 'from examples.running import service\n\nwith service("maya@example.com") as (http, maya):\n    http.post("/tasks", json={"title": "plan"}, headers=maya)\n    seen = http.get("/tasks/1", headers=maya).json()["version"]\n    for title in ("plan for Monday", "plan for Friday"):\n        answer = http.patch("/tasks/1", json={"version": seen, "title": title}, headers=maya)\n        print(answer.status_code, answer.json()["title"])\n    print(http.get("/tasks/1", headers=maya).json()["title"])', out: "200 plan for Monday\n409 somebody else has changed this task, please load it again\nplan for Monday" },
    learn: [['h', 'rest', 'optimistic-locking'], ['h', 'sql', 'locking-deadlocks']] },
  { ph: 'Lists and conflicts', n: 'Compare and write', h: 'Check and change in one statement',
    p: ['Load, compare the version in Python, then save: between comparing and saving another request can slip in. The database can do both in **one** `UPDATE`, if the version stands in the `WHERE`. Then the number of changed rows tells us what happened.'],
    task: { k: 'code', q: 'Write `Tasks.change(task_id, version, **values)`. It writes the values and raises the version by one, if `version` is current. An old version raises `Conflict`, an unknown or foreign task `NotFound`. It returns the changed task.',
      learn: [['b', 'session-unit-of-work'], ['b', 'bulk-performance']], hint: 'Three conditions in the `where`: id, owner, version. If `done.rowcount` is 0, ask `self.get(task_id)`: it raises `NotFound` by itself if the task is not there.',
      answer: 'This is **optimistic locking**: nobody waits, and a collision is noticed when it happens. `refresh` is needed because the session may hold an older copy of the object in memory; the `UPDATE` went past it.',
      code: { at: REP, lib: SA, given: [ERR, DB], starter: hole(REP, '        done = await self._session.execute(\n            update', '        return task', '        task = await self.get(task_id)\n        for name, value in values.items():\n            setattr(task, name, value)\n        await self._session.flush()\n        return task'), solution: files[REP],
        tests: MEM + `async def story(s, maya, ravi):
    task = await maya.add("plan")
    got = await maya.change(task.id, 1, title="plan A")
    same((got.title, got.version), ("plan A", 2), "changed, and the version grew")
    await raised(Conflict, maya.change(task.id, 1, title="plan B"), "an old version")
    same((await maya.get(task.id)).title, "plan A", "the first change is still there")
    await raised(NotFound, ravi.change(task.id, 2, title="x"), "a foreign task")
    await raised(NotFound, maya.change(99, 1, title="x"), "an unknown task")
asyncio.run(main())` } } },

  { ph: 'Accounts', n: 'Passwords', h: 'We do not know your password',
    p: ['We store what Argon2 makes out of the password: a text with the method, its cost, a random **salt** and the hash. Two people with the same password get different texts, so a stolen table cannot be searched for equal ones.',
      'To check a login we compute it again with the stored salt. The way back does not exist. The parameters are part of the text, so they can be raised later, and old hashes still work.'],
    code: { name: 'hashes.py', lib: 'Argon2, PyJWT', given: [ERR, SEC], src: 'from tasks.security import hash_password, password_matches\n\na, b = hash_password("made-up-password"), hash_password("made-up-password")\nprint(a.split("$")[1:4])\nprint("equal texts:", a == b)\nprint(password_matches(a, "made-up-password"), password_matches(b, "made-up-password"))\nprint(password_matches(a, "Made-up-password"))', out: "['argon2id', 'v=19', 'm=65536,t=3,p=4']\nequal texts: False\nTrue True\nFalse" },
    learn: [['b', 'password-storage'], ['h', 'fast', 'password-hashing']], m: ['0', 'migrations', '0', 'nowhere'] },
  { ph: 'Accounts', n: 'Slow on purpose', h: 'SHA-256 is a good hash. Why not here?',
    p: ['`hashlib.sha256` is safe, standard, and needs no package. A graphics card computes billions of them per second. Argon2id needs tens of milliseconds and many megabytes of memory for **one**.'],
    task: { k: 'mcq', q: 'Against which attack does the slowness help?', opts: ['Somebody stole the table and tries millions of common passwords', 'Somebody reads the password on its way to the server', 'Somebody uses SQL injection to change a hash', 'Somebody steals the token of a signed-in user'], ans: 0,
      why: { 1: 'That is the job of HTTPS.', 2: 'Placeholders help against that.', 3: 'With a token nobody needs the password any more.' },
      learn: [['b', 'password-storage'], ['b', 'random-secrets-hashing']], hint: 'Who has to compute the hash once per login, and who a billion times?',
      answer: 'People choose guessable passwords, and the attacker tries the guesses at home, where no login limit stops them. At 50 ms and 64 MB per guess, a billion guesses are about 580 days of computing instead of a second. For a random token of 32 bytes SHA-256 would be right: there is nothing to guess.' } },
  { ph: 'Accounts', n: 'The unknown email', h: 'The answer takes 2 ms. Or 50.',
    p: ['A login fails for two reasons: the email is unknown, or the password is wrong. Both get the same 401 with the same text. In a first version the unknown email was answered at once, because there was no hash to check.'],
    task: { k: 'mcq', q: 'Why does `password_matches` compute a hash even when there is no user?', opts: ['Otherwise the time shows which email addresses are registered', 'Argon2 has to be warmed up before the first real login', 'It makes the code shorter, as one branch is saved', 'The database would otherwise close the connection'], ans: 0,
      why: { 1: 'Each call costs the same; nothing is warmed up.', 2: 'It is longer, and somebody will want to “simplify” it. Hence the comment.', 3: 'The connection does not notice the pause.' },
      learn: [['b', 'password-storage'], ['b', 'owasp-python']], hint: 'The text is the same. What can an attacker measure, besides the text?',
      answer: 'A stopwatch is enough: 2 ms means unknown, 50 ms means registered. A list of registered addresses is useful for phishing. Checking against the hash of nobody evens the time out. Registration still tells (`409`); where that matters, one sends an email instead of an answer.' } },
  { ph: 'Accounts', n: 'Inside a token', h: 'A signed note, not a locked box',
    p: ['After the login the client sends a JWT with each request. It has three parts: header, content, signature. The first two are only base64, and anybody can read them, as this program shows without any secret.',
      'The **signature** is what matters: only who knows the secret can make one that fits. Change one character of the content, and it no longer does.'],
    code: { name: 'inside.py', lib: 'Argon2, PyJWT', given: [ERR, SEC], src: 'import json\nfrom base64 import urlsafe_b64decode\nfrom datetime import UTC, datetime\nfrom tasks.errors import NotSignedIn\nfrom tasks.security import make_token, read_token\n\nSECRET = "made-up-secret-for-trying-things"\ntoken = make_token(7, SECRET, 30, now=datetime(2030, 1, 1, tzinfo=UTC))\nhead, body, signature = token.split(".")\nfor part in (head, body):\n    print(json.loads(urlsafe_b64decode(part + "==")))\nforged = body[:10] + ("A" if body[10] != "A" else "B") + body[11:]\ntry:\n    read_token(f"{head}.{forged}.{signature}", SECRET)\nexcept NotSignedIn as error:\n    print("refused:", error)', out: "{'alg': 'HS256', 'typ': 'JWT'}\n{'sub': '7', 'iat': 1893456000, 'exp': 1893457800}\nrefused: the token is not valid, please sign in again" },
    learn: [['b', 'jwt-python'], ['h', 'rest', 'jwt']], c: ['warn', 'Never put anything secret into a JWT. Everybody who holds it can read it.'] },
  { ph: 'Accounts', n: 'Reading a token', h: 'Trust the signature, and nothing before it',
    p: ['The header of a token says which algorithm it uses. But the header comes from the client. Old libraries believed it: with `"alg": "none"` a token without a signature was accepted. Today **we** say which algorithm is allowed.'],
    task: { k: 'code', q: 'Write `read_token(token, secret)`. It returns the id of the user. Expired, forged, unsigned or incomplete tokens raise `NotSignedIn`. Only `HS256` is allowed, and `sub` and `exp` must be there.',
      learn: [['b', 'jwt-python'], ['h', 'fast', 'oauth2-password-jwt']], hint: '`jwt.decode(token, secret, algorithms=["HS256"], options={"require": [...]})`. All its errors inherit from `jwt.InvalidTokenError`.',
      answer: '`decode` checks signature and expiry; `require` refuses a token that never expires. The message does not say **why** it failed: that would only help somebody who is trying. `int(...)` can fail as well, and then the token is just as worthless.',
      code: { at: SEC, lib: 'PyJWT, Argon2', given: [ERR], starter: hole(SEC, '    try:\n        claims', 'from None', '    claims = jwt.decode(token, options={"verify_signature": False})\n    return int(claims["sub"])'), solution: files[SEC],
        tests: `import warnings
warnings.simplefilter("ignore")
from datetime import UTC, datetime
import jwt
from tasks.errors import NotSignedIn
from tasks.security import make_token, read_token
S = "made-up-secret-for-the-tests-only"
same(read_token(make_token(7, S, 30), S), 7, "a good token")
later = 4102444800
for what, bad in {
    "expired": make_token(7, S, 30, now=datetime(2020, 1, 1, tzinfo=UTC)),
    "signed by somebody else": make_token(7, "another made-up secret of 32 bytes", 30),
    "unsigned": jwt.encode({"sub": "7", "exp": later}, None, algorithm="none"),
    "another algorithm": jwt.encode({"sub": "7", "exp": later}, S * 2, algorithm="HS512"),
    "without an end": jwt.encode({"sub": "7"}, S, algorithm="HS256"),
    "no number": jwt.encode({"sub": "admin", "exp": later}, S, algorithm="HS256"),
    "no token at all": "hello"}.items():
    fails(NotSignedIn, lambda: read_token(bad, S), f"a token that is {what}")` } } },
  { ph: 'Accounts', n: 'Signing out', h: 'The laptop was stolen',
    p: ['Maya’s laptop is gone, and the browser on it is signed in. She changes her password on the phone. The token on the laptop is signed correctly and valid for 30 minutes, and our service never looks a token up anywhere.'],
    task: { k: 'text', q: 'How can the service refuse this token before it expires? Describe one way, and what it costs.',
      learn: [['b', 'jwt-python'], ['b', 'sessions-cookies-python'], ['h', 'rest', 'sessions-tokens']], hint: 'The service has to **know** something that is not in the token. Our `current_user` loads the user from the database for each request anyway.',
      answer: 'A number in the user’s row, say `token_generation`, is written into each token. Changing the password raises it, and `current_user` refuses tokens with an older number. It costs nearly nothing **here**, because the user is loaded anyway. Other ways: a list of blocked tokens (one lookup per request), or access tokens of 5 minutes plus a stored refresh token that can be deleted (more requests, more code, but the other services need no lookup). In general: a token that nobody looks up cannot be called back. If you look it up each time, a simple random session id would have done as well.' } },

  { ph: 'The interface', n: 'In and out', h: 'The table is not the interface',
    p: ['`User` has a column `password_hash`. If an endpoint returned the table object as it is, the hash would be in the answer, and a new column would become public the day it is added. So there are separate models for what comes in and what goes out.'],
    task: { k: 'code', q: 'Write the model `Registration`: `email` of type `Email`, and `password` with 12 to 128 characters. Unknown fields are refused. And `UserOut` with `id` and `email`, which can be made from a table object.',
      learn: [['b', 'pydantic-core-deep'], ['h', 'fast', 'response-models']], hint: 'Inherit from `In` and `Out`: they carry the settings `extra="forbid"` and `from_attributes=True`.',
      answer: 'The upper limit for the password is not about taste: hashing a text of 50 MB would be a cheap attack. `UserOut` is a list of what is **allowed** out; a forgotten field is missing and somebody asks, while a forgotten exclusion is a leak and nobody notices.',
      code: { at: SCH, lib: 'Pydantic', given: [ERR, DOM], starter: hole(SCH, 'class Registration(In):', 'max_length=128)]', 'class Registration(BaseModel):\n    email: str\n    password: str').replace('class UserOut(Out):\n    id: int\n    email: str', 'class UserOut(Out):\n    id: int\n    email: str\n    password_hash: str'), solution: files[SCH],
        tests: `from types import SimpleNamespace
from pydantic import ValidationError
from tasks.schemas import Registration, UserOut
r = Registration(email=" Maya@Example.com ", password="made-up-password")
same(r.email, "maya@example.com", "the address is tidied")
for what, data in {
    "a short password": {"email": "a@b.de", "password": "short"},
    "an endless password": {"email": "a@b.de", "password": "x" * 129},
    "no address": {"email": "maya", "password": "made-up-password"},
    "an unknown field": {"email": "a@b.de", "password": "made-up-password", "is_admin": True}}.items():
    fails(ValidationError, lambda: Registration(**data), what)
row = SimpleNamespace(id=1, email="a@b.de", password_hash="$argon2id$...")
same(UserOut.model_validate(row).model_dump(), {"id": 1, "email": "a@b.de"}, "the hash stays inside")` } } },
  { ph: 'The interface', n: 'Too many fields', h: 'A request with an extra field',
    p: ['Somebody sends `PATCH /tasks/1` with `{"version": 1, "owner_id": 2}`. In a hurry one could write `await own.change(task_id, **body)` with the raw JSON.'],
    task: { k: 'mcq', q: 'What would happen with the raw JSON, and what does `extra="forbid"` do about it?', opts: ['The task would change its owner; now the answer is 422 and names the field', 'Nothing would happen, as unknown columns are ignored by SQL', 'The database would refuse it, because owner_id is a foreign key', 'FastAPI removes such fields from every request by itself'], ans: 0,
      why: { 1: '`owner_id` is a real column, so it would be written.', 2: 'User 2 exists. For the foreign key everything is in order.', 3: 'With raw JSON it removes nothing. A model ignores unknown fields silently by default.' },
      learn: [['b', 'owasp-python'], ['h', 'rest', 'owasp-api']], hint: '`owner_id` is a column of the table, and user 2 exists.',
      answer: 'It is called **mass assignment**. A model that lists the allowed fields already protects us. `forbid` goes one step further and **says** so, which also helps honest clients: a misspelled `titel` gets an answer instead of silence.' } },
  { ph: 'The interface', n: 'Who is asking', h: 'Each endpoint says what it needs',
    p: ['An endpoint asks for `own: OwnTasks`. FastAPI sees that this needs a session and a user, that the user needs the same session and the token from the header, and calls them in this order, each once per request.',
      'The effect is worth more than the comfort: an endpoint that works with tasks **cannot** be written without a signed-in user, because there is no other way to get a `Tasks` object.'],
    code: { name: 'api.py (the chain)', src: part(API, 'async def session', 'OwnTasks =') + '\n\n\nOwnTasks = Annotated[Tasks, Depends(own_tasks)]', norun: true },
    learn: [['b', 'dependency-injection-deep'], ['h', 'fast', 'current-user']], m: ['9', 'migrations', '0', 'nowhere'] },
  { ph: 'The interface', n: 'One request', h: 'What happens in which order?',
    p: ['`PATCH /tasks/1` arrives with a good token, a good body and an old version. Several parts of the program touch it before the answer leaves.'],
    task: { k: 'order', q: 'Put the stations of this request in order.', items: ['The middleware notes the time and calls the rest', 'The session is opened, the token is read, the user is loaded', 'The endpoint calls own.change()', 'The UPDATE hits no row, and Conflict is raised', 'The transaction is rolled back', 'The handler turns Conflict into a 409 with a JSON body', 'The middleware adds the request number and writes the log line'],
      learn: [['b', 'starlette-internals'], ['b', 'middleware-design']], hint: 'The middleware is the outermost shell: it is first and last. The exception leaves the `async with` of the session before it reaches the handler.',
      answer: 'From the outside in and back. The rollback needs no code: `sessions.begin()` is a context manager, and an exception passing through it takes the transaction back. That is why the endpoints contain no `commit` and no `try`.' } },
  { ph: 'The interface', n: 'Errors as data', h: 'The validation error repeats the password',
    p: ['FastAPI’s default answer to an invalid request contains the field `input`: the value that was wrong. For a password that is too short, this is the password. It travels back and lands in the logs of everything in between.'],
    task: { k: 'code', q: 'Write the handler `invalid(request, error)`. Status 422, title `the request is not valid`, and `errors`: a list with `field` (for example `password`) and `message` for each problem. No values from the request.',
      learn: [['h', 'rest', 'error-format'], ['h', 'fast', 'validation-errors']], hint: '`error.errors()` gives dictionaries with `loc` and `msg`. `loc` begins with `body` or `query`; the rest, joined with dots, is the name. `problem(...)` builds the answer.',
      answer: 'All errors of the service now have one form, `application/problem+json` from RFC 9457: `title`, `status`, and more where it helps. A client needs one piece of code for all of them. We pick the two harmless fields instead of deleting the dangerous one.',
      code: { at: API, lib: LIB, given: ALL, starter: hole(API, '    # not error["input"]', 'errors=errors)', '    return JSONResponse({"detail": str(error.errors())}, 422)'), solution: files[API],
        tests: `from examples.running import service
with service("maya@example.com") as (http, maya):
    a = http.post("/users", json={"email": "ravi", "password": "hunter2"})
    same((a.status_code, a.headers["content-type"]), (422, "application/problem+json"), "status and type")
    body = a.json()
    same((body["title"], body["status"]), ("the request is not valid", 422), "title and status")
    same([e["field"] for e in body["errors"]], ["email", "password"], "the names of the fields")
    check(all(e["message"] for e in body["errors"]), "each with a message")
    check("hunter2" not in a.text, "the password does not come back")
    same(http.get("/tasks?limit=0", headers=maya).json()["errors"][0]["field"], "limit", "a parameter of the address")` } } },
  { ph: 'The interface', n: 'Blocking the loop', h: 'Twenty logins at nine o’clock',
    p: ['Say that checking a password takes 50 ms of pure computing (it was 70 to 80 on the machine this course was written on). A first version called `password_matches(...)` directly in the `async def`. At nine o’clock twenty people sign in at the same moment, and one client asks for `/health/live` just after them.'],
    task: { k: 'num', q: 'All twenty checks run on the event loop, one after the other. About how many **milliseconds** does the health question wait?', calc: '20 * 50', tol: 0.06, unit: 'ms',
      learn: [['b', 'sync-async-threadpool'], ['b', 'asyncio-debugging']], hint: 'There is one thread. Nothing else runs while it computes.',
      answer: '20 × 50 = **1,000 ms**. An orchestrator with a time limit of one second would restart a healthy service. With `await run_in_threadpool(...)` the work runs in threads; `argon2` releases the GIL while it computes, so the loop goes on and several cores help. Rule: no call on the loop that computes or blocks for more than a few milliseconds.' } },
  { ph: 'The interface', n: 'Saved, really?', h: '201, and then the commit fails',
    p: ['The session comes from a dependency with `yield`. By default, FastAPI runs the part after `yield` when the answer has **already been sent**. For us that part is the commit. We wrote `Depends(session, scope="function")`, which has been possible since FastAPI 0.121.'],
    task: { k: 'mcq', q: 'What can go wrong with the default?', opts: ['The client reads 201 although the commit fails a moment later', 'The commit runs twice, once before and once after the answer', 'The session is closed before the endpoint can use it', 'The answer is never sent, because the commit blocks it'], ans: 0,
      why: { 1: 'It runs once. The question is when.', 2: 'The endpoint always runs before the part after `yield`.', 3: 'With the default the answer does not wait for it, and that is the problem.' },
      learn: [['h', 'fast', 'yield-dependencies'], ['b', 'transactions-python']], hint: 'A commit can fail: a lost connection, a constraint that is checked late. Who finds out if the answer is already on its way?',
      answer: 'The client believes in a task that does not exist. Less dramatic and more frequent: it asks for the new task at once and gets 404, because the commit is still running. With `scope="function"` the transaction ends before the answer leaves, and a failed commit becomes an honest 500. The default is right for things an answer still needs while it is being sent, such as an open file.' } },

  { ph: 'Tests', n: 'The test client', h: 'A real database for every test',
    p: ['Each test gets its own SQLite file, built by **the same migrations** as production. So each test run also tests the migrations. `TestClient` runs the app in the same process, lifespan included, without a port. With the current Starlette it warns that it will want `httpx2` instead of `httpx`; that package was not available here, so `pyproject.toml` silences this one warning.',
      'The settings are an argument of `create_app`. No environment variable is patched, and no dependency is replaced: the tests use the path that real requests take.'],
    code: { file: 'tests/conftest.py', norun: true }, learn: [['b', 'integration-testing'], ['h', 'fast', 'testclient-pytest'], ['h', 'fast', 'test-database']], m: ['9', 'migrations', '18', 'laptop'] },
  { ph: 'Tests', n: 'What to test', h: 'Which tests would hurt most if they were missing?',
    p: ['A test for “create a task and read it” is written by everybody. The expensive mistakes of a service for several people are of another kind: they give no error message, and nobody in the team sees them.'],
    task: { k: 'multi', q: 'Which of these mistakes would stay **silent** without a test of its own?', opts: ['Ravi can read Maya’s tasks', 'The second of two writers wins without a message', 'The model has a column that no migration creates', 'The service does not start because an import is wrong', 'POST /tasks answers 500 every time'], ans: [0, 1, 2],
      learn: [['b', 'tdd-test-design'], ['b', 'authorization-python']], hint: 'Go through them: would somebody notice within five minutes on a laptop with one account and a fresh database?',
      answer: 'The first two need two accounts or two writers, and nobody has those by accident while developing. The third works on any laptop where the tables were made with `create_all`, and breaks in production; `alembic check` finds it in a second. The last two announce themselves.' } },
  { ph: 'Tests', n: 'The suite', h: '18 tests, from the rule to the wire',
    p: ['Five groups are plain functions: moves, cursors, passwords, tokens, settings. The rest sends requests. Most of the time goes into Argon2, which is slow in tests too. In a large suite one lowers its cost **for the tests only**.'],
    code: { run: ['pytest -q', 'pytest -q --collect-only -k "people or writer or agree"'], out: "$ pytest -q\n..................                                                     [100%]\n18 passed in …s\n$ pytest -q --collect-only -k \"people or writer or agree\"\ntests/test_api.py::test_models_and_migrations_agree\ntests/test_api.py::test_the_second_writer_is_told\ntests/test_api.py::test_other_people_see_nothing\n\n3/18 tests collected (15 deselected) in …s" }, learn: [['b', 'test-speed-ci'], ['b', 'testing-deep']] },

  { ph: 'Operation', n: 'The log line', h: '“It was slow around ten”',
    p: ['One line per request: number, method, path, status, duration. The number also stands in the answer as `X-Request-ID`. When a user reports a problem with it, you find the one line among a million.',
      'What is **not** there matters as much: no body, no token, no query text. Logs are read by more people than the database, and they are kept longer. The duration changes from run to run, so the program hides it here.'],
    code: { name: 'logline.py', lib: LIB, given: ALL, src: 'import logging, re\nfrom examples.running import service\n\n\nclass Show(logging.Handler):\n    def emit(self, record):\n        line = record.getMessage()\n        print(re.sub(r"^\\w{12}", "<number>", re.sub(r"\\d+ ms", "<time>", line)))\n\n\nlog = logging.getLogger("tasks")\nlog.setLevel("INFO")\nlog.addHandler(Show())\nwith service("maya@example.com") as (http, maya):\n    http.get("/tasks?limit=5", headers=maya)\n    http.get("/tasks/99", headers=maya)\n    print(len(http.get("/health/live").headers["x-request-id"]), "characters in X-Request-ID")', out: "<number> POST /users 201 <time>\n<number> POST /login 200 <time>\n<number> GET /tasks 200 <time>\n<number> GET /tasks/99 404 <time>\n<number> GET /health/live 200 <time>\n12 characters in X-Request-ID" },
    learn: [['b', 'logging-deep'], ['h', 'rest', 'logging-tracing']] },
  { ph: 'Operation', n: 'Alive or ready', h: 'The database is away for a minute',
    p: ['There are two health addresses. `/health/live` answers as long as the process runs. `/health/ready` also asks the database. The platform restarts a container that is not **live**, and sends no requests to one that is not **ready**.'],
    task: { k: 'mcq', q: 'The platform asks `/health/ready` for **both** questions. The database is away for a minute. What happens?', opts: ['All containers are restarted although nothing is wrong with them', 'Nothing, as the two addresses give the same answer', 'The database is restarted by the platform', 'Requests are kept until the database is back'], ans: 0,
      why: { 1: 'In this minute they differ: live is fine, ready is not.', 2: 'The platform only knows our containers.', 3: 'Nobody keeps them. They fail or go elsewhere.' },
      learn: [['b', 'kubernetes-python'], ['h', 'docker', 'healthchecks']], hint: 'What does the platform do with a container that is “not alive”? Does that bring the database back?',
      answer: 'A restart repairs a stuck process, not a missing database. And when it returns, all containers start at the same time and storm it with new connections. So: live asks only about **this process**, ready asks whether it makes sense to send work.' } },
  { ph: 'Operation', n: 'The image', h: 'Two stages, one small image',
    p: ['The first stage has uv and builds the environment from `uv.lock`. The second one takes only the result: no build tools, no tests, no cache. The program runs as a user without rights, so a hole in our code is not at once a hole in the container.',
      'This file is shown and was **not built here**: the course downloads nothing. On your machine: `docker build -t tasks .`. It needs the `uv.lock` that `uv lock` writes.'],
    code: { file: 'Dockerfile', title: 'DOCKERFILE' }, learn: [['b', 'python-docker-images'], ['h', 'docker', 'multi-stage']], m: ['9', 'migrations', '18', 'image'] },
  { ph: 'Operation', n: 'Layers', h: 'One changed line, a build of three minutes',
    p: ['Docker keeps the result of each line and uses it again as long as nothing **above or in it** has changed. In a first version `COPY . .` stood at the top, and each corrected typo installed all packages anew.'],
    task: { k: 'order', q: 'Order the lines of the build stage so that a change in the code costs as little as possible.', items: ['FROM python:3.14-slim', 'COPY pyproject.toml uv.lock ./', 'RUN uv sync --locked --no-dev --no-install-project', 'COPY src ./src', 'RUN uv sync --locked --no-dev --no-editable'],
      learn: [['h', 'docker', 'layer-caching'], ['b', 'python-docker-images']], hint: 'What changes once a month, and what ten times a day?',
      answer: 'The rare things first. As long as `uv.lock` stays the same, the packages come from the cache, and a change in `src` repeats only the last two lines. `--no-install-project` is what makes the third line possible: at this point our own code is not there yet.' } },
  { ph: 'Operation', n: 'Secrets', h: 'How does the secret get into the container?',
    p: ['The service needs `TOKEN_SECRET`. Somebody suggests `ENV TOKEN_SECRET=…` in the Dockerfile, “the repository is private anyway”. Somebody else wants to copy a `.env` file and delete it in the next line.'],
    task: { k: 'mcq', q: 'What is wrong with both ideas?', opts: ['The secret stays readable in the image, for everybody who can pull it', 'Environment variables cannot hold 32 bytes', 'The container would be slower at the start', 'Docker refuses images with a file called .env'], ans: 0,
      why: { 1: 'They can hold far more.', 2: 'You could not measure it.', 3: 'It accepts them, unfortunately. `.dockerignore` keeps ours out.' },
      learn: [['b', 'secrets-python'], ['h', 'docker', 'build-args-secrets']], hint: 'A deleted file is gone in the **last** layer. What about the layer before?',
      answer: 'Each layer is kept. `docker history` shows an `ENV`, and a deleted file is still in the layer in which it was copied. The secret is given when the container **starts**: by the platform, from a secret store. So the same image runs in test and in production, and a secret can be changed without a build.' } },
  { ph: 'Operation', n: 'Compose', h: 'Database, migration, service: in this order',
    p: ['On a laptop, Compose starts everything together. The migration is a service of its own that runs once and ends. Only when it has ended **successfully** does the API start. If each of four API containers ran the migration at its own start, they would get in each other’s way.',
      'PostgreSQL takes the place of SQLite. Only the address changes: `postgresql+asyncpg://…`. Our tests ran on SQLite, so run them once against PostgreSQL before you trust that sentence. This file was not started here either.'],
    code: { file: 'compose.yaml', title: 'YAML' }, learn: [['h', 'docker', 'compose-deps'], ['b', 'postgres-psycopg']], c: ['warn', 'The password in this file is made up and for one laptop only. A real one never stands in the repository.'] },
  { ph: 'Operation', n: 'Without a break', h: 'Rename a column while people work',
    p: ['`title` should become `name` in the database. During a deployment old and new containers run side by side for some minutes. If the column is renamed first, the old ones fail; if the code comes first, the new ones do.'],
    task: { k: 'order', q: 'Put the steps into an order in which every running version always finds what it needs.', items: ['Migration: add the new column, empty and optional', 'Deploy code that writes both columns and still reads the old one', 'Copy the old values into the new column, in small portions', 'Deploy code that reads and writes only the new column', 'Migration: drop the old column'],
      learn: [['b', 'release-strategies-python'], ['b', 'alembic-deep']], hint: 'Ask after each step: does the version from **before** still work? And which rows are missing if you copy too early?',
      answer: 'Expand, move, contract. Writing both has to begin **before** copying, otherwise the rows that arrive in between are missing. Each step can be taken back alone, until the last one. Five steps for one name: that is why names are worth five minutes of thought at the start.' } },
  { ph: 'Operation', n: 'Connections', h: 'How many connections does the service open?',
    p: ['SQLAlchemy keeps a pool for each engine: 5 connections that stay open, and up to 10 more under load. Each process has its own engine. PostgreSQL allows 100 connections by default, for everybody together.'],
    task: { k: 'num', q: 'The service runs in 4 containers with 2 processes each. How many connections can it open at most?', calc: '4 * 2 * (5 + 10)', tol: 0, unit: 'connections',
      learn: [['b', 'connection-pools'], ['b', 'capacity-workers']], hint: 'Containers × processes × (pool + overflow).',
      answer: '4 × 2 × 15 = **120**, more than PostgreSQL gives. Under load, and only then, some requests fail with “too many clients already”. Choose the pool from the limit backwards, and leave room for migrations and for a person with `psql`. With many more processes a pooler such as PgBouncer stands in between.' } },
  { ph: 'Operation', n: 'The review', h: '“Is this ready for production?”',
    p: ['A senior colleague reads the project and asks what is still missing before real users come. The honest answer is a list with an order, not “everything is fine” and not “a lot”.'],
    task: { k: 'text', q: 'Name three things that are missing, the most important first, and say for each what could happen without it.',
      learn: [['h', 'rest', 'rate-limit-abuse'], ['b', 'redis-locks-limits'], ['b', 'github-actions-python']], hint: 'Think of an attacker at `/login`, of the day the disk breaks, and of the person who merges on Friday evening.',
      answer: 'A good list: (1) **A limit for login attempts**, per address and per account. Without it somebody tries passwords all night, and since each try costs us 50 ms, they also slow the service down. (2) **Backups that were restored once as a test**. Without them a wrong `DELETE` is final. (3) **A pipeline** that runs linter, tests and `alembic check` before merging, and the tests against PostgreSQL. Also good: calling tokens back, email confirmation, metrics with an alarm, limits for the size of requests. Weak answers are wishes without a consequence (“Kubernetes”, “microservices”).' } },
  { ph: 'Operation', n: 'What you built', tag: 'RECAP', h: 'A service that assumes the worst',
    p: ['Two people write at once, a token is forged, a commit fails, a container starts before the database: for each of these there is one place in the code that deals with it, and for most of them a test that proves it.',
      'The next project builds a shop with Django. There, many of these decisions are already made by the framework. You now know which ones they are, and can judge them.'],
    table: [['Danger', 'Answer'], ['Other people’s data', 'the owner is in each query; 404'], ['Lost updates', 'a version in the WHERE; 409'], ['Guessing passwords', 'Argon2id, same answer, same time'], ['Forged tokens', 'one allowed algorithm, an end date'], ['Leaks', 'separate models for the way out'], ['A blocked loop', 'computing goes into threads'], ['Old and new side by side', 'expand, move, contract']],
    c: ['key', 'For each request ask: who is asking, may they, what if somebody else is faster, and who notices if it fails?'], m: ['+9', '+migrations', '+18', '+image'] },
];

export default {
  min: 330, ref: 'FastAPI · SQLAlchemy 2 · Alembic · PyJWT', lib: 'FastAPI, SQLAlchemy, aiosqlite, Alembic, PyJWT, argon2-cffi, HTTPX and pytest',
  env: { DATABASE_URL: 'sqlite+aiosqlite:///demo.db' }, commands: {},
  brief: 'Maya’s team wants to share its tasks between a web page, a phone app and a script. You build the service behind them: accounts, logins, tasks that belong to somebody, lists with thousands of entries, and two people who change the same thing at the same moment. It starts with an empty folder and ends with a container image. Everything in Python was really run with SQLite; the files for Docker and PostgreSQL are shown, and the text says that they were not started here.',
  met: ['Endpoints', 'Schema', 'Tests', 'Runs on'],
  files, steps,
};
