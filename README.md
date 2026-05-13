# Maintenance Dispatch System

A full-stack property maintenance management portal built with **Django REST Framework** + **Next.js**.

## Demo Accounts

| Username | Password | Role |
|---|---|---|
| manager1 | password123 | Property Manager |
| staff1 | password123 | Maintenance Staff |
| staff2 | password123 | Maintenance Staff |
| resident1 | password123 | Resident |
| resident2 | password123 | Resident |

---

## Architecture

### Backend: Django REST Framework

#### Models
- **User** (extends `AbstractUser`) — adds a `role` field: `manager`, `staff`, or `resident`.
- **MaintenanceRequest** — tracks title, description, category, status, priority, unit number, creator (FK → resident), and assignee (FK → staff).

#### Permission Classes

**`MaintenanceRequestPermission`** (custom `BasePermission`):
- `has_permission`: passes all authenticated users to the view level.
- `has_object_permission`: enforces row-level access:
  - **Manager** → full access to every object.
  - **Staff** → only objects where `assigned_to == request.user`. Write blocked if the task isn't theirs.
  - **Resident** → only objects where `created_by == request.user`. All non-GET methods return `403` (hard-blocked, not just filtered).

**`IsManager`** / **`IsStaff`** / **`IsResident`** — simple role-check permissions used on specific endpoints (e.g., only managers can see the staff list).

#### Serializer-level validation (`MaintenanceRequestSerializer.validate`):
- Staff can only submit `status` updates (`in_progress` or `completed`) — any other field raises a `ValidationError`.
- Managers can only assign `pending` requests, and only to users with `role='staff'`.
- This double-layer (permission class + serializer) ensures business rules can't be circumvented even via direct API calls.

---

### Cookie-Based Authentication (Session + CSRF)

**Login flow:**
1. Frontend calls `GET /api/csrf/` on page load → Django generates a CSRF cookie (`csrftoken`) via `get_token()`. The cookie is `HttpOnly=False` so JS can read it.
2. User submits credentials → `POST /api/auth/login/` with `X-CSRFToken` header (read from cookie). Django's `authenticate()` + `login()` creates a session and sets `sessionid` cookie (`HttpOnly=True`).
3. All subsequent API requests automatically include `sessionid` (browser sends it). Mutating requests include `X-CSRFToken` in the header.

**Security settings:**
- `SESSION_COOKIE_HTTPONLY = True` — session cookie not accessible to JS.
- `CSRF_COOKIE_HTTPONLY = False` — JS needs to read the CSRF token to put it in the header.
- `SESSION_COOKIE_SAMESITE = 'Lax'` — prevents CSRF from cross-site navigations while allowing normal same-site usage.
- `CORS_ALLOW_CREDENTIALS = True` + explicit `CORS_ALLOWED_ORIGINS` — only the registered frontend origin can send credentialed requests.
- In production: `SESSION_COOKIE_SECURE = True` and `CSRF_COOKIE_SECURE = True` (HTTPS only).

---

## Running Locally

### Backend
```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data
python manage.py runserver
```
API runs at `http://localhost:8000`

### Frontend
```bash
cd frontend
npm install
npm run dev
```
App runs at `http://localhost:3000`

---

## Deployment

### Backend (Render / Railway)
1. Set environment variables:
   - `SECRET_KEY` — a long random string
   - `DEBUG=False`
   - `FRONTEND_URL` — your deployed frontend URL
2. Build command: `pip install -r requirements.txt && python manage.py migrate && python manage.py seed_data && python manage.py collectstatic --noinput`
3. Start command: `gunicorn core.wsgi`

### Frontend (Vercel)
1. Set `NEXT_PUBLIC_API_URL` to your deployed backend URL.
2. `npm run build` then deploy.

---

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/csrf/` | Public |
| POST | `/api/auth/login/` | Public |
| POST | `/api/auth/logout/` | Authenticated |
| GET | `/api/auth/me/` | Authenticated |
| GET | `/api/staff/` | Manager only |
| GET | `/api/requests/` | Filtered by role |
| POST | `/api/requests/` | Resident only |
| PATCH | `/api/requests/{id}/` | Manager (any field) / Staff (status only) |
| PATCH | `/api/requests/{id}/assign/` | Manager only |
| DELETE | `/api/requests/{id}/` | Manager only |

---

## Git Workflow

- `main` — stable production branch
- `feature/django-backend` — all backend work
- `feature/nextjs-frontend` — all frontend work
- Commits use conventional format: `feat:`, `fix:`, `chore:`, `docs:`
