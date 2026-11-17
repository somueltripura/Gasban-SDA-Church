# ✝ Gasban SDA Church Website & Management System

Official web portal and member directory management system for **Gasban Seventh-day Adventist (SDA) Church**. Built with a modern, modular containerized architecture using **FastAPI**, **PostgreSQL**, **Caddy Server**, and a responsive frontend powered by **Tailwind CSS**.

---

## 📌 Project Overview

This project provides:
1. **Public Church Website:** Clean, responsive church homepage displaying church history, faith pillars, worship schedule, ministries, leadership, and contact information.
2. **Public Member Directory:** Real-time searchable and filterable directory of church members and pastoral leadership.
3. **Moderator Admin Dashboard:** Secure management portal for church administrators to create, update, search, upload photos, and manage church member records.
4. **Containerized Multi-Service Backend:** Fully automated local/production deployment with Docker Compose, PostgreSQL database, and Caddy reverse proxy.

---

## 🛠️ Tech Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Frontend** | HTML5, Tailwind CSS, JavaScript | Lightweight, responsive public site & admin UI |
| **Backend API** | FastAPI (Python 3.12) | Asynchronous RESTful API for authentication & CRUD |
| **Database** | PostgreSQL 17 (Alpine) | Robust relational database with connection pooling |
| **Web Server / Proxy** | Caddy v2 (Alpine) | High-performance reverse proxy & static file server |
| **DevOps** | Docker & Docker Compose | Multi-container automated orchestration |

---

## 📁 Project Structure

```text
Gasban SDA Church/
├── docker-compose.yml       # Orchestrates Database, API & Caddy web server
├── .env                     # Private environment configuration (DB credentials, secrets)
├── .env.example             # Template for environment configuration
├── .gitignore               # Protects secrets, uploads, and cached files
├── Caddyfile                # Web server routing, reverse proxy & security rules
├── Readme.md                # Project documentation
│
├── frontend/                # Public website pages & assets
│   ├── index.html           # Main church homepage
│   ├── member.html          # Public searchable member directory
│   └── assets/              # Static styling, scripts, and imagery
│       ├── css/             # Stylesheets (style.css)
│       ├── js/              # Client scripts (main.js, public-members.js)
│       └── images/          # Church photos, ministry banners & leadership portraits
│
├── backend/                 # FastAPI REST API & database service
│   ├── Dockerfile           # Python 3.12 container definition
│   ├── requirements.txt     # Python dependencies (FastAPI, SQLAlchemy, psycopg, etc.)
│   ├── app.py               # API routes, authentication, JWT, and models
│   └── seed_members.json    # Initial sample directory seed dataset
│
├── admin/                   # Moderator Admin Panel UI
│   ├── admin.html           # Moderator dashboard & login interface
│   ├── admin.css            # Dashboard styling
│   └── admin.js             # Admin management & API interaction logic
│
└── uploads/                 # Storage for uploaded member photographs
```

---

## 🚀 Getting Started

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

---

### 1. Environment Setup

Copy `.env.example` to create your `.env` file (if not already created):

```powershell
cp .env.example .env
```

Ensure your `.env` contains the required settings:

```env
POSTGRES_DB=gasban_church
POSTGRES_USER=gasban_admin
POSTGRES_PASSWORD=your_strong_db_password
ADMIN_EMAIL=admin@gasban.church
ADMIN_PASSWORD=your_admin_password
JWT_SECRET=your_jwt_signing_secret
CORS_ORIGINS=http://localhost:8080
COOKIE_SECURE=false
COOKIE_SAMESITE=lax
UPLOAD_DIR=/data/uploads
```

> **Tip:** You can generate a secure `JWT_SECRET` using Python:
> ```powershell
> python -c "import secrets; print(secrets.token_urlsafe(48))"
> ```

---

### 2. Start Application with Docker

From the root project directory (`Gasban SDA Church`), run:

```powershell
docker compose up -d --build
```

Docker will build the API image, launch the PostgreSQL database, and start the Caddy web server automatically.

---

### 3. Accessing the Application

Once running, visit the following URLs in your browser:

| Portal | URL | Notes |
| :--- | :--- | :--- |
| 🌐 **Church Website** | [http://localhost:8080/](http://localhost:8080/) | Public homepage |
| 👥 **Member Directory** | [http://localhost:8080/member.html](http://localhost:8080/member.html) | Live member list |
| ⚙️ **Admin Dashboard** | [http://localhost:8080/admin](http://localhost:8080/admin) | Moderator login & CRUD panel |
| 📑 **API Documentation** | [http://localhost:8080/docs](http://localhost:8080/docs) | Swagger UI interactive API docs |

---

## 🔐 Admin Authentication

Log in to the Admin Dashboard ([http://localhost:8080/admin](http://localhost:8080/admin)) using the credentials configured in your `.env` file:
- **Email:** Value of `ADMIN_EMAIL` (e.g. `admin@gasban.church`)
- **Password:** Value of `ADMIN_PASSWORD` (e.g. `Admin@Gasban2026`)

*(The initial moderator account is automatically provisioned at backend startup. Changing `ADMIN_PASSWORD` in `.env` and restarting the container will update the password.)*

---

## 💡 Useful Docker Commands

```powershell
# Start all containers in the background
docker compose up -d

# Rebuild containers after code changes
docker compose up -d --build

# View real-time logs from all services
docker compose logs -f

# View logs for a specific service (api, db, or web)
docker compose logs -f api

# Check container status & health
docker compose ps

# Stop all containers safely
docker compose down

# Stop and remove all containers, networks, and data volumes (Warning: resets DB)
docker compose down -v
```

---

## 🔒 Production Deployment Notes

1. **HTTPS / Domain:** Caddy handles automatic Let's Encrypt SSL certificates when a public domain is specified in the `Caddyfile`.
2. **Cookies & CORS:** In production, set `COOKIE_SECURE=true` and adjust `CORS_ORIGINS` to match your production domain.
3. **Database Security:** PostgreSQL is not exposed to the public host and only communicates inside the private Docker network. Keep backups of `postgres_data` and `uploads_data` volumes.

---

## 📄 License & Credits

Developed for **Gasban Seventh-day Adventist Church**. All rights reserved.
