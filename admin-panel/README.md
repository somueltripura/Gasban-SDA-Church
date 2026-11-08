# Gasban Church Admin Panel

The admin panel currently provides moderator login and full CRUD for the public church member directory. The FastAPI service and PostgreSQL database run in Docker; Caddy serves the existing static site and proxies `/api/*` and `/media/*` to the API on the same origin.

## Local setup

Requirements: Docker Desktop with Docker Compose.

1. Copy `admin-panel/.env.example` to `admin-panel/.env`.
2. Set unique values for `POSTGRES_PASSWORD`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (at least 12 characters). URL-safe random strings work well for both passwords. Generate a signing key with:

   ```powershell
   python -c "import secrets; print(secrets.token_urlsafe(48))"
   ```

   Put the generated value in `JWT_SECRET`. Do not commit `.env`.
3. From the repository root, start the services:

   ```powershell
   docker compose --env-file admin-panel/.env -f admin-panel/docker-compose.yml up --build -d
   ```
4. Open [http://localhost:8080/admin-panel/admin.html](http://localhost:8080/admin-panel/admin.html) and sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
5. The public member page is available at [http://localhost:8080/member.html](http://localhost:8080/member.html). Add/update member records in the admin panel; the directory reads its published records from the API.

On a new database, the first moderator setup imports the directory's existing 30 placeholder/sample cards once. Replace these sample names and phone values with approved real information before publishing the site.

Useful endpoints: `/api/health` for service health and `/docs` for the FastAPI schema. The PostgreSQL port is not exposed to the host.

## Production notes

- Put the site and API behind HTTPS on the same origin, or set the `api-base` meta tag in both `admin.html` and `member.html` to the API origin and set `CORS_ORIGINS` to the exact frontend origin.
- Set `COOKIE_SECURE=true` in production. For a cross-site frontend/API deployment, use `COOKIE_SAMESITE=none` with HTTPS; otherwise keep `lax`.
- Use long, unique database and moderator passwords, restrict who can access the moderator account, and back up the `postgres_data` and `uploads_data` volumes.
- Keep the database private. Configure production TLS, firewalling, monitoring, and an edge rate limit before public deployment.
- The initial moderator is provisioned from environment variables at service startup; changing `ADMIN_PASSWORD` rotates that account's password on restart. There is no public registration or password-reset route.
- The API currently manages member records. Ministry, notice, and other page content remain in the existing static site and are not editable from this first admin module.
- SQLAlchemy creates the initial tables on startup. Use a migration tool such as Alembic before making schema changes to a database that contains real data.
