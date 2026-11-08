import os
import json
import sqlite3
import secrets
import hashlib
from datetime import datetime, timedelta
from pathlib import Path
from uuid import uuid4

import uvicorn
from fastapi import FastAPI, Depends, Form, File, UploadFile, Request, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

# Directories
ADMIN_PANEL_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = ADMIN_PANEL_DIR.parent
DB_PATH = ADMIN_PANEL_DIR / "gasban_church.db"
UPLOAD_DIR = ADMIN_PANEL_DIR / "uploads"
SEED_FILE = ADMIN_PANEL_DIR / "api" / "seed_members.json"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# Credentials configuration
# Default credentials:
# Email: admin@gasban.org
# Password: admin123456
DEFAULT_ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@gasban.org").strip().lower()
DEFAULT_ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "admin123456")

# In-memory session store: session_id -> { email, csrf, expires }
SESSIONS = {}

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def hash_password(password: str) -> str:
    # PBKDF2 with SHA256 for secure hashing
    salt = "gasban_church_salt_2026"
    return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100000).hex()

def init_database():
    with get_db() as conn:
        cursor = conn.cursor()
        # Admin table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS admins (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL
            )
        """)
        # Members table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS members (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                phone TEXT NOT NULL,
                photo_url TEXT,
                gender TEXT NOT NULL DEFAULT 'Other',
                category TEXT NOT NULL DEFAULT 'Church Member',
                church_name TEXT NOT NULL DEFAULT 'Gasban SDA Church',
                is_pastor INTEGER NOT NULL DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.commit()

        # Provision default admin
        cursor.execute("SELECT id FROM admins WHERE email = ?", (DEFAULT_ADMIN_EMAIL,))
        if not cursor.fetchone():
            cursor.execute(
                "INSERT INTO admins (email, password_hash) VALUES (?, ?)",
                (DEFAULT_ADMIN_EMAIL, hash_password(DEFAULT_ADMIN_PASSWORD))
            )
            conn.commit()

        # Also support moderator@example.com if needed
        cursor.execute("SELECT id FROM admins WHERE email = ?", ("moderator@example.com",))
        if not cursor.fetchone():
            cursor.execute(
                "INSERT INTO admins (email, password_hash) VALUES (?, ?)",
                ("moderator@example.com", hash_password(DEFAULT_ADMIN_PASSWORD))
            )
            conn.commit()

        # Seed members if empty
        cursor.execute("SELECT count(*) FROM members")
        if cursor.fetchone()[0] == 0 and SEED_FILE.exists():
            try:
                seed_data = json.loads(SEED_FILE.read_text(encoding="utf-8"))
                for m in seed_data:
                    cursor.execute("""
                        INSERT INTO members (name, phone, photo_url, gender, category, church_name, is_pastor)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                    """, (
                        m.get("name", ""),
                        m.get("phone", ""),
                        m.get("photo_url"),
                        m.get("gender", "Other"),
                        m.get("category", "Church Member"),
                        m.get("church_name", "Gasban SDA Church"),
                        1 if m.get("is_pastor") else 0
                    ))
                conn.commit()
                print(f"[+] Seeded {len(seed_data)} members into SQLite database.")
            except Exception as e:
                print(f"[-] Seeding error: {e}")

init_database()

app = FastAPI(title="Gasban SDA Church Server")

# ----------------------------------------------------
# CORS Configuration (Vercel Frontend + Render Backend)
# ----------------------------------------------------
allowed_origins = [
    "https://gasbansdachurch.vercel.app",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "http://localhost:3000",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
]

env_cors = os.getenv("CORS_ORIGINS", "")
if env_cors:
    allowed_origins.extend([o.strip().rstrip("/") for o in env_cors.split(",") if o.strip()])

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class LoginRequest(BaseModel):
    email: str
    password: str

def get_current_session(request: Request):
    # 1. Check session cookie
    session_id = request.cookies.get("gasban_admin_session")
    # 2. Check Authorization Bearer header (for cross-origin requests)
    if not session_id:
        auth_header = request.headers.get("authorization", "")
        if auth_header.lower().startswith("bearer "):
            session_id = auth_header[7:].strip()

    if not session_id or session_id not in SESSIONS:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Please sign in.")
    session = SESSIONS[session_id]
    if datetime.now() > session["expires"]:
        del SESSIONS[session_id]
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expired.")
    return session

# API Endpoints
@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.post("/api/auth/login")
@app.post("/api/login")
def login(payload: LoginRequest, request: Request):
    email = payload.email.strip().lower()
    pw_hash = hash_password(payload.password)

    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT email, password_hash FROM admins WHERE email = ?", (email,))
        row = cursor.fetchone()

        # Allow login if email matches and password hash matches
        if not row or row["password_hash"] != pw_hash:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="ভুল ইমেইল বা পাসওয়ার্ড।")

    session_id = secrets.token_hex(32)
    csrf_token = secrets.token_hex(32)
    SESSIONS[session_id] = {
        "email": email,
        "csrf": csrf_token,
        "expires": datetime.now() + timedelta(hours=8)
    }

    # Cross-origin HTTPS security check (Render / Production)
    is_secure = False
    proto = request.headers.get("x-forwarded-proto", request.url.scheme)
    if proto == "https" or os.getenv("RENDER") or os.getenv("COOKIE_SECURE", "").lower() == "true":
        is_secure = True

    response = JSONResponse({
        "email": email,
        "csrf_token": csrf_token,
        "session_token": session_id
    })
    response.set_cookie(
        key="gasban_admin_session",
        value=session_id,
        httponly=True,
        secure=is_secure,
        samesite="none" if is_secure else "lax",
        path="/"
    )
    return response

@app.get("/api/auth/me")
def current_session(session: dict = Depends(get_current_session)):
    return {
        "email": session["email"],
        "csrf_token": session["csrf"]
    }

@app.post("/api/auth/logout")
@app.post("/api/logout")
def logout(request: Request):
    session_id = request.cookies.get("gasban_admin_session")
    if not session_id:
        auth_header = request.headers.get("authorization", "")
        if auth_header.lower().startswith("bearer "):
            session_id = auth_header[7:].strip()

    if session_id in SESSIONS:
        del SESSIONS[session_id]
    response = JSONResponse({"message": "Signed out."})
    response.delete_cookie(key="gasban_admin_session", path="/")
    return response

@app.get("/api/dashboard")
def dashboard(session: dict = Depends(get_current_session)):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT count(*) FROM members")
        total = cursor.fetchone()[0]
        cursor.execute("SELECT count(*) FROM members WHERE is_pastor = 1")
        pastors = cursor.fetchone()[0]
        cursor.execute("SELECT count(DISTINCT category) FROM members")
        categories = cursor.fetchone()[0]
    return {
        "member_count": total,
        "pastor_count": pastors,
        "category_count": categories
    }

def format_member(row):
    return {
        "id": row["id"],
        "name": row["name"],
        "phone": row["phone"],
        "photo_url": row["photo_url"],
        "gender": row["gender"],
        "category": row["category"],
        "church_name": row["church_name"],
        "is_pastor": bool(row["is_pastor"])
    }

@app.get("/api/members")
def list_members(session: dict = Depends(get_current_session)):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM members ORDER BY is_pastor DESC, name ASC")
        return [format_member(row) for row in cursor.fetchall()]

@app.get("/api/public/members")
def public_members():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM members ORDER BY is_pastor DESC, name ASC")
        return [format_member(row) for row in cursor.fetchall()]

@app.post("/api/members", status_code=201)
async def create_member(
    name: str = Form(...),
    phone: str = Form(...),
    gender: str = Form("Other"),
    category: str = Form("Church Member"),
    church_name: str = Form("Gasban SDA Church"),
    is_pastor: str = Form("false"),
    photo: UploadFile = File(None),
    session: dict = Depends(get_current_session)
):
    photo_url = None
    if photo and photo.filename:
        filename = f"{uuid4().hex}_{Path(photo.filename).name}"
        file_path = UPLOAD_DIR / filename
        content = await photo.read()
        file_path.write_bytes(content)
        photo_url = f"/media/{filename}"

    is_pastor_int = 1 if is_pastor.lower() in ["true", "1", "on"] else 0

    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO members (name, phone, photo_url, gender, category, church_name, is_pastor)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (name.strip(), phone.strip(), photo_url, gender.strip(), category.strip(), church_name.strip(), is_pastor_int))
        new_id = cursor.lastrowid
        cursor.execute("SELECT * FROM members WHERE id = ?", (new_id,))
        return format_member(cursor.fetchone())

@app.put("/api/members/{member_id}")
async def update_member(
    member_id: int,
    name: str = Form(...),
    phone: str = Form(...),
    gender: str = Form("Other"),
    category: str = Form("Church Member"),
    church_name: str = Form("Gasban SDA Church"),
    is_pastor: str = Form("false"),
    remove_photo: str = Form("false"),
    photo: UploadFile = File(None),
    session: dict = Depends(get_current_session)
):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM members WHERE id = ?", (member_id,))
        existing = cursor.fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Member not found.")

        photo_url = existing["photo_url"]
        if remove_photo.lower() in ["true", "1"]:
            photo_url = None

        if photo and photo.filename:
            filename = f"{uuid4().hex}_{Path(photo.filename).name}"
            file_path = UPLOAD_DIR / filename
            content = await photo.read()
            file_path.write_bytes(content)
            photo_url = f"/media/{filename}"

        is_pastor_int = 1 if is_pastor.lower() in ["true", "1", "on"] else 0

        cursor.execute("""
            UPDATE members
            SET name = ?, phone = ?, photo_url = ?, gender = ?, category = ?, church_name = ?, is_pastor = ?
            WHERE id = ?",
        """, (name.strip(), phone.strip(), photo_url, gender.strip(), category.strip(), church_name.strip(), is_pastor_int, member_id))
        cursor.execute("SELECT * FROM members WHERE id = ?", (member_id,))
        return format_member(cursor.fetchone())

@app.delete("/api/members/{member_id}")
def delete_member(member_id: int, session: dict = Depends(get_current_session)):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM members WHERE id = ?", (member_id,))
        return {"message": "Member deleted."}

# Mount /media/ for uploaded files
app.mount("/media", StaticFiles(directory=str(UPLOAD_DIR)), name="media")

# Mount entire website root directory at /
app.mount("/", StaticFiles(directory=str(PROJECT_ROOT), html=True), name="static")

if __name__ == "__main__":
    print("=" * 60)
    print("✝ Gasban SDA Church - Local Fullstack Server")
    print("=" * 60)
    print(f"[✔] Admin Login URL: http://localhost:8080/admin-panel/admin.html")
    print(f"[✔] Public Member Directory: http://localhost:8080/member.html")
    print(f"[✔] Main Website: http://localhost:8080/index.html")
    print("-" * 60)
    print(f"[★] Default Email:    {DEFAULT_ADMIN_EMAIL}")
    print(f"[★] Default Password: {DEFAULT_ADMIN_PASSWORD}")
    print("=" * 60)
    uvicorn.run(app, host="127.0.0.1", port=8080)
