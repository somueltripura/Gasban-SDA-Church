from __future__ import annotations

import hashlib
import hmac
import io
import json
import os
import secrets
import base64
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Annotated, Iterator, TypeAlias
from uuid import uuid4
import warnings

from fastapi import Depends, FastAPI, File, Form, HTTPException, Request, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from PIL import Image, UnidentifiedImageError
try:
    from pwdlib import PasswordHash  # type: ignore[import-not-found]
except ImportError:
    class PasswordHash:
        """Use stdlib PBKDF2 when the optional pwdlib package is unavailable."""

        @classmethod
        def recommended(cls):
            return cls()

        def hash(self, password: str) -> str:
            salt = secrets.token_bytes(16)
            iterations = 600_000
            digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, iterations)
            return "$pbkdf2-sha256${}${}${}".format(
                iterations,
                _b64url_encode(salt),
                _b64url_encode(digest),
            )

        def verify(self, password: str, encoded: str) -> bool:
            try:
                scheme, algorithm, iterations, salt, expected = encoded.split("$")
                if scheme or algorithm != "pbkdf2-sha256":
                    return False
                count = int(iterations)
                if count < 1:
                    return False
                actual = hashlib.pbkdf2_hmac(
                    "sha256", password.encode(), _b64url_decode(salt), count
                )
                return hmac.compare_digest(actual, _b64url_decode(expected))
            except (ValueError, TypeError):
                return False


    def _b64url_decode(value: str) -> bytes:
        return base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import Boolean, DateTime, Integer, String, create_engine, func, select  # pyright: ignore[reportMissingImports]
from sqlalchemy.dialects.postgresql import insert as pg_insert  # pyright: ignore[reportMissingImports]
from sqlalchemy.exc import SQLAlchemyError  # pyright: ignore[reportMissingImports]
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker  # pyright: ignore[reportMissingImports]


PASSWORD_HASHER = PasswordHash.recommended()
TOKEN_COOKIE = "gasban_admin_session"
TOKEN_LIFETIME = timedelta(hours=8)
MAX_UPLOAD_BYTES = 5 * 1024 * 1024
ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP"}
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", str(Path(__file__).resolve().parent / "uploads"))).resolve()
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


class Base(DeclarativeBase):
    pass


class Admin(Base):
    __tablename__ = "admins"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    token_version: Mapped[int] = mapped_column(Integer, default=0, nullable=False)


class Member(Base):
    __tablename__ = "members"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    phone: Mapped[str] = mapped_column(String(40), nullable=False)
    photo_url: Mapped[str | None] = mapped_column(String(255), nullable=True)
    gender: Mapped[str] = mapped_column(String(20), default="Other", nullable=False)
    category: Mapped[str] = mapped_column(String(80), default="Church Member", nullable=False)
    church_name: Mapped[str] = mapped_column(String(120), default="Gasban SDA Church", nullable=False)
    is_pastor: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class GalleryItem(Base):
    __tablename__ = "gallery_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    category: Mapped[str] = mapped_column(String(50), default="worship", nullable=False)
    image_url: Mapped[str] = mapped_column(String(255), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class GalleryItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    category: str
    image_url: str


class LoginAttempt(Base):
    __tablename__ = "login_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    client_key: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    failed_attempts: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    blocked_until: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=256)


class MemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    phone: str
    photo_url: str | None
    gender: str
    category: str
    church_name: str
    is_pastor: bool


class AdminSession(BaseModel):
    admin_id: int
    csrf_token: str


class InvalidSessionToken(ValueError):
    pass


def _b64url_encode(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).rstrip(b"=").decode("ascii")


def encode_session_token(claims: dict, secret: str) -> str:
    header = _b64url_encode(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    payload = {
        key: int(value.timestamp()) if isinstance(value, datetime) else value
        for key, value in claims.items()
    }
    body = _b64url_encode(json.dumps(payload, separators=(",", ":")).encode())
    signing_input = f"{header}.{body}"
    signature = hmac.new(secret.encode(), signing_input.encode("ascii"), hashlib.sha256).digest()
    return f"{signing_input}.{_b64url_encode(signature)}"


def decode_session_token(token: str, secret: str) -> dict:
    try:
        header_part, payload_part, signature_part = token.split(".")
        signing_input = f"{header_part}.{payload_part}"
        signature = base64.urlsafe_b64decode(signature_part + "=" * (-len(signature_part) % 4))
        expected = hmac.new(secret.encode(), signing_input.encode("ascii"), hashlib.sha256).digest()
        if not hmac.compare_digest(signature, expected):
            raise InvalidSessionToken
        header = json.loads(base64.urlsafe_b64decode(header_part + "=" * (-len(header_part) % 4)))
        claims = json.loads(base64.urlsafe_b64decode(payload_part + "=" * (-len(payload_part) % 4)))
        if not isinstance(header, dict) or header.get("alg") != "HS256" or not isinstance(claims, dict):
            raise InvalidSessionToken
        expiration = claims.get("exp")
        issued_at = claims.get("iat")
        now = datetime.now(timezone.utc).timestamp()
        if isinstance(expiration, bool) or not isinstance(expiration, (int, float)) or expiration <= now:
            raise InvalidSessionToken
        if isinstance(issued_at, (int, float)) and issued_at > now:
            raise InvalidSessionToken
        return claims
    except (ValueError, TypeError, UnicodeError, json.JSONDecodeError, base64.binascii.Error):
        raise InvalidSessionToken from None


def get_cookie_settings() -> tuple[bool, str]:
    secure = os.getenv("COOKIE_SECURE", "false").lower() == "true"
    same_site = os.getenv("COOKIE_SAMESITE", "lax").lower()
    if same_site not in {"lax", "strict", "none"}:
        raise RuntimeError("COOKIE_SAMESITE must be lax, strict, or none.")
    if same_site == "none" and not secure:
        raise RuntimeError("COOKIE_SECURE must be true when COOKIE_SAMESITE=none.")
    return secure, same_site


def get_db(request: Request) -> Iterator[Session]:
    with request.app.state.session_factory() as session:
        yield session


def get_current_admin(request: Request, db: Annotated[Session, Depends(get_db)]) -> AdminSession:
    token = request.cookies.get(TOKEN_COOKIE)
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Please sign in.")
    try:
        claims = decode_session_token(token, request.app.state.jwt_secret)
        admin_id = int(claims["sub"])
        csrf_token = str(claims["csrf"])
    except (InvalidSessionToken, KeyError, TypeError, ValueError):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expired. Please sign in.")
    admin = db.get(Admin, admin_id)
    if admin is None or type(claims.get("ver")) is not int or claims["ver"] != admin.token_version:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Please sign in.")
    if request.method not in {"GET", "HEAD", "OPTIONS"}:
        origin = request.headers.get("origin")
        if origin not in request.app.state.allowed_origins:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Request origin is not allowed.")
        submitted_csrf = request.headers.get("x-csrf-token", "")
        if not hmac.compare_digest(csrf_token, submitted_csrf):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid request token.")
    return AdminSession(admin_id=admin_id, csrf_token=csrf_token)


AdminRequired: TypeAlias = Annotated[AdminSession, Depends(get_current_admin)]
DbSession: TypeAlias = Annotated[Session, Depends(get_db)]


def client_key(request: Request, secret: str) -> str:
    forwarded_for = request.headers.get("x-forwarded-for", "")
    address = forwarded_for.split(",")[-1].strip() if forwarded_for else (
        request.client.host if request.client else "unknown"
    )
    return hmac.new(secret.encode(), address.encode(), hashlib.sha256).hexdigest()


def image_path(filename: str | None) -> Path | None:
    if not filename or not filename.startswith("/media/"):
        return None
    return UPLOAD_DIR / Path(filename).name


async def store_image(upload: UploadFile | None) -> str | None:
    if upload is None or not upload.filename:
        return None
    content = await upload.read(MAX_UPLOAD_BYTES + 1)
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Image must be 5 MB or smaller.")
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(io.BytesIO(content)) as image:
                if image.format not in ALLOWED_IMAGE_FORMATS:
                    raise HTTPException(status_code=415, detail="Use a JPEG, PNG, or WebP image.")
                image.verify()
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(io.BytesIO(content)) as image:
                image.thumbnail((1600, 1600))
                converted = image.convert("RGB")
                filename = f"{uuid4().hex}.webp"
                target = UPLOAD_DIR / filename
                converted.save(target, format="WEBP", quality=86, method=5)
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError, Image.DecompressionBombWarning):
        raise HTTPException(status_code=415, detail="The uploaded file is not a valid supported image.")
    return f"/media/{filename}"


def validate_member_fields(name: str, phone: str, gender: str, category: str, church_name: str) -> tuple[str, ...]:
    clean_name = name.strip()
    clean_phone = phone.strip()
    clean_gender = gender.strip()
    clean_category = category.strip()
    clean_church_name = church_name.strip()
    if not clean_name or not clean_phone or not clean_category or not clean_church_name:
        raise HTTPException(status_code=422, detail="Name, phone, category, and church name are required.")
    if clean_gender not in {"Male", "Female", "Other"}:
        raise HTTPException(status_code=422, detail="Choose a valid gender option.")
    if len(clean_name) > 120 or len(clean_phone) > 40 or len(clean_category) > 80 or len(clean_church_name) > 120:
        raise HTTPException(status_code=422, detail="One or more fields exceed the allowed length.")
    return clean_name, clean_phone, clean_gender, clean_category, clean_church_name


@asynccontextmanager
async def lifespan(app: FastAPI):
    database_url = os.getenv("DATABASE_URL", "")
    admin_email = os.getenv("ADMIN_EMAIL", "").strip().lower()
    admin_password = os.getenv("ADMIN_PASSWORD", "")
    jwt_secret = os.getenv("JWT_SECRET", "")
    if not database_url.startswith("postgresql+psycopg://"):
        raise RuntimeError("Set DATABASE_URL to a PostgreSQL psycopg URL.")
    if not admin_email or len(admin_email) > 254:
        raise RuntimeError("Set ADMIN_EMAIL to the authorized moderator email.")
    if len(admin_password) < 12:
        raise RuntimeError("ADMIN_PASSWORD must contain at least 12 characters.")
    if len(jwt_secret) < 32:
        raise RuntimeError("JWT_SECRET must contain at least 32 characters.")
    secure, same_site = get_cookie_settings()
    origins = {origin.strip().rstrip("/") for origin in os.getenv("CORS_ORIGINS", "").split(",") if origin.strip()}
    if not origins:
        raise RuntimeError("Set at least one trusted frontend origin in CORS_ORIGINS.")

    engine = create_engine(database_url, pool_pre_ping=True)
    app.state.engine = engine
    app.state.session_factory = sessionmaker(bind=engine, expire_on_commit=False)
    app.state.jwt_secret = jwt_secret
    app.state.allowed_origins = origins
    app.state.cookie_secure = secure
    app.state.cookie_samesite = same_site
    app.state.dummy_password_hash = PASSWORD_HASHER.hash(secrets.token_urlsafe(32))

    Base.metadata.create_all(engine)
    with app.state.session_factory() as db:
        admins = list(db.scalars(select(Admin).order_by(Admin.id)))
        first_admin = not admins
        admin = admins[0] if admins else None
        if admin is None:
            db.add(Admin(email=admin_email, password_hash=PASSWORD_HASHER.hash(admin_password)))
        else:
            for old_admin in admins[1:]:
                db.delete(old_admin)
            db.flush()
            admin.email = admin_email
            admin.password_hash = PASSWORD_HASHER.hash(admin_password)
            admin.token_version += 1
        db.commit()
        if first_admin and db.scalar(select(Member.id).limit(1)) is None:
            seed_file = Path(__file__).with_name("seed_members.json")
            seed_data = json.loads(seed_file.read_text(encoding="utf-8"))
            db.add_all(Member(**record) for record in seed_data)
            db.commit()
        if db.scalar(select(GalleryItem.id).limit(1)) is None:
            default_gallery = [
                {"title": "গাছবান এসডিএ চার্চ ভবন", "description": "প্রাকৃতিক স্নিগ্ধ পাহাড়ি পরিবেশ", "category": "worship", "image_url": "/assets/images/hero-church.jpg"},
                {"title": "সাবাথ সকালের যৌথ আরাধনা", "description": "শাস্ত্র পাঠ ও প্রার্থনাময় মুহূর্ত", "category": "worship", "image_url": "/assets/images/sabbath-worship.jpg"},
                {"title": "পাহাড়ি নদীতে পবিত্র বাপ্তিস্ম", "description": "খ্রিস্টে নবজন্ম ও বিশ্বাসের অঙ্গীকার", "category": "baptism", "image_url": "/assets/images/baptism-river.jpg"},
                {"title": "যুব সংঘের উন্মুক্ত প্রাঙ্গণে স্তুতিগান", "description": "আনন্দ ও ঐক্যের বন্ধন", "category": "youth", "image_url": "/assets/images/youth-ministry.jpg"},
                {"title": "শিশুদের সাবাথ স্কুল ও গল্প বলা", "description": "বাইবেল শিক্ষা ও রঙিন ছবি আঁকা", "category": "children", "image_url": "/assets/images/children-ministry.jpg"},
                {"title": "পালকীয় শুভেচ্ছা ও বাইবেল আলোচনা", "description": "মমতাপূর্ণ খ্রিস্টীয় নেতৃত্ব", "category": "worship", "image_url": "/assets/images/pastor.png"},
            ]
            db.add_all(GalleryItem(**item) for item in default_gallery)
            db.commit()
    try:
        yield
    finally:
        engine.dispose()


app = FastAPI(title="Gasban Church Admin API", version="1.0.0", lifespan=lifespan)


@app.middleware("http")
async def protect_api_responses(request: Request, call_next):
    response = await call_next(request)
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
        response.headers["X-Content-Type-Options"] = "nosniff"
    return response


cors_origins = sorted({origin.rstrip("/") for origin in os.getenv("CORS_ORIGINS", "").split(",") if origin.strip()})
if not cors_origins:
    cors_origins = ["https://gasbansdachurch.vercel.app", "http://localhost:8080", "http://127.0.0.1:8080"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)
app.mount("/media", StaticFiles(directory=UPLOAD_DIR), name="media")


@app.get("/api/health")
def health(db: DbSession):
    db.execute(select(1))
    return {"status": "ok"}


@app.post("/api/auth/login")
@app.post("/api/login")
def login(payload: LoginRequest, request: Request, db: DbSession):
    if request.headers.get("origin", "").rstrip("/") not in request.app.state.allowed_origins:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Request origin is not allowed.")
    key = client_key(request, request.app.state.jwt_secret)
    now = datetime.now(timezone.utc)
    db.execute(
        pg_insert(LoginAttempt)
        .values(client_key=key, failed_attempts=0)
        .on_conflict_do_nothing(index_elements=[LoginAttempt.client_key])
    )
    db.flush()
    attempt = db.scalar(select(LoginAttempt).where(LoginAttempt.client_key == key).with_for_update())
    if attempt and attempt.blocked_until and attempt.blocked_until > now:
        raise HTTPException(status_code=429, detail="Too many failed sign-in attempts. Try again later.")

    email = payload.email.strip().lower()
    admin = db.scalar(select(Admin).where(Admin.email == email))
    dummy_hash = request.app.state.dummy_password_hash
    password_hash = admin.password_hash if admin else dummy_hash
    valid_password = PASSWORD_HASHER.verify(payload.password, password_hash)
    if not admin or not valid_password:
        attempt.failed_attempts += 1
        if attempt.failed_attempts >= 5:
            attempt.blocked_until = now + timedelta(minutes=15)
            attempt.failed_attempts = 0
        db.commit()
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")

    if attempt:
        db.delete(attempt)
        db.commit()
    csrf_token = secrets.token_urlsafe(32)
    token = encode_session_token(
        {"sub": str(admin.id), "csrf": csrf_token, "ver": admin.token_version, "exp": now + TOKEN_LIFETIME, "iat": now},
        request.app.state.jwt_secret,
    )
    response = JSONResponse({"csrf_token": csrf_token, "email": admin.email})
    response.set_cookie(
        TOKEN_COOKIE,
        token,
        max_age=int(TOKEN_LIFETIME.total_seconds()),
        httponly=True,
        secure=request.app.state.cookie_secure,
        samesite=request.app.state.cookie_samesite,
        path="/",
    )
    return response


@app.get("/api/auth/me")
def current_session(admin: AdminRequired, db: DbSession):
    account = db.get(Admin, admin.admin_id)
    return {"csrf_token": admin.csrf_token, "email": account.email}


@app.post("/api/auth/logout")
def logout(admin: AdminRequired, request: Request):
    response = JSONResponse({"message": "Signed out."})
    response.delete_cookie(
        TOKEN_COOKIE,
        httponly=True,
        secure=request.app.state.cookie_secure,
        samesite=request.app.state.cookie_samesite,
        path="/",
    )
    return response


@app.get("/api/dashboard")
def dashboard(admin: AdminRequired, db: DbSession):
    return {
        "members": db.scalar(select(func.count()).select_from(Member)) or 0,
        "pastors": db.scalar(select(func.count()).select_from(Member).where(Member.is_pastor.is_(True))) or 0,
        "categories": db.scalar(select(func.count(func.distinct(Member.category)))) or 0,
        "gallery": db.scalar(select(func.count()).select_from(GalleryItem)) or 0,
    }


@app.get("/api/members", response_model=list[MemberResponse])
def list_members(admin: AdminRequired, db: DbSession):
    return list(db.scalars(select(Member).order_by(Member.is_pastor.desc(), Member.name)))


@app.get("/api/public/members", response_model=list[MemberResponse])
def public_members(db: DbSession):
    return list(db.scalars(select(Member).order_by(Member.is_pastor.desc(), Member.name)))


@app.post("/api/members", response_model=MemberResponse, status_code=201)
async def create_member(
    admin: AdminRequired,
    db: DbSession,
    name: Annotated[str, Form()],
    phone: Annotated[str, Form()],
    gender: Annotated[str, Form()] = "Other",
    category: Annotated[str, Form()] = "Church Member",
    church_name: Annotated[str, Form()] = "Gasban SDA Church",
    is_pastor: Annotated[bool, Form()] = False,
    photo: Annotated[UploadFile | None, File()] = None,
):
    clean = validate_member_fields(name, phone, gender, category, church_name)
    photo_url = await store_image(photo)
    member = Member(
        name=clean[0], phone=clean[1], gender=clean[2], category=clean[3],
        church_name=clean[4], is_pastor=is_pastor, photo_url=photo_url,
    )
    db.add(member)
    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        image = image_path(photo_url)
        if image and image.exists():
            image.unlink()
        raise
    db.refresh(member)
    return member


@app.put("/api/members/{member_id}", response_model=MemberResponse)
async def update_member(
    member_id: int,
    admin: AdminRequired,
    db: DbSession,
    name: Annotated[str, Form()],
    phone: Annotated[str, Form()],
    gender: Annotated[str, Form()] = "Other",
    category: Annotated[str, Form()] = "Church Member",
    church_name: Annotated[str, Form()] = "Gasban SDA Church",
    is_pastor: Annotated[bool, Form()] = False,
    remove_photo: Annotated[bool, Form()] = False,
    photo: Annotated[UploadFile | None, File()] = None,
):
    member = db.get(Member, member_id)
    if member is None:
        raise HTTPException(status_code=404, detail="Member not found.")
    clean = validate_member_fields(name, phone, gender, category, church_name)
    replacement = await store_image(photo)
    old_photo = member.photo_url
    member.name, member.phone, member.gender, member.category, member.church_name = clean
    member.is_pastor = is_pastor
    if replacement:
        member.photo_url = replacement
    elif remove_photo:
        member.photo_url = None
    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        image = image_path(replacement)
        if image and image.exists():
            image.unlink()
        raise
    db.refresh(member)
    if member.photo_url != old_photo:
        image = image_path(old_photo)
        if image and image.exists():
            image.unlink()
    return member


@app.delete("/api/members/{member_id}")
def delete_member(member_id: int, admin: AdminRequired, db: DbSession):
    member = db.get(Member, member_id)
    if member is None:
        raise HTTPException(status_code=404, detail="Member not found.")
    old_photo = member.photo_url
    db.delete(member)
    db.commit()
    image = image_path(old_photo)
    if image and image.exists():
        image.unlink()
    return {"message": "Member deleted."}


@app.get("/api/gallery", response_model=list[GalleryItemResponse])
def get_gallery_items(db: DbSession):
    return list(db.scalars(select(GalleryItem).order_by(GalleryItem.id.desc())))


@app.post("/api/gallery", response_model=GalleryItemResponse, status_code=201)
async def create_gallery_item(
    admin: AdminRequired,
    db: DbSession,
    title: Annotated[str, Form(...)],
    category: Annotated[str, Form(...)],
    description: Annotated[str, Form()] = "",
    file: Annotated[UploadFile, File()] = None,
):
    if not title.strip():
        raise HTTPException(status_code=400, detail="Title is required.")
    if not file or not file.filename:
        raise HTTPException(status_code=400, detail="Image file is required.")
    image_url = await store_image(file)
    if not image_url:
        raise HTTPException(status_code=400, detail="Failed to upload image.")
    item = GalleryItem(
        title=title.strip(),
        category=category.strip().lower(),
        description=description.strip(),
        image_url=image_url,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@app.delete("/api/gallery/{item_id}")
def delete_gallery_item(item_id: int, admin: AdminRequired, db: DbSession):
    item = db.get(GalleryItem, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Item not found.")
    old_img = item.image_url
    db.delete(item)
    db.commit()
    image = image_path(old_img)
    if image and image.exists():
        image.unlink()
    return {"message": "Gallery item deleted."}
