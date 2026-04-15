# Running Locally

## Prerequisites

- Node.js 20+ and npm
- Python 3.11+ recommended
- PostgreSQL running locally

## 1. Create the database

Default backend connection:

```env
postgresql://postgres:sakthi@localhost:5432/student_db
```

Create a PostgreSQL database named `student_db`, or set a custom `DATABASE_URL` before starting the backend.

PowerShell example:

```powershell
$env:DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/student_db"
```

## 2. Install backend dependencies

From the repo root:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt
```

## 3. Seed sample data

This project includes demo users and sample records.

```powershell
python backend/seed.py
```

Demo credentials:

- Student: `student1` / `student123`
- Admin: `admin1` / `admin123`

## 4. Start the backend

Run this from the repo root:

```powershell
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URL:

```text
http://localhost:8000
```

## 5. Install frontend dependencies

Open a second terminal:

```powershell
cd frontend
npm install
```

## 6. Start the frontend

```powershell
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## 7. Optional frontend API override

If your backend is not on `http://localhost:8000`, create `frontend/.env` with:

```env
VITE_API_URL=http://localhost:8000
```

## Quick checks

- Backend health: open `http://localhost:8000/docs`
- Frontend login: open `http://localhost:5173`
- If login fails after schema changes, rerun `python backend/seed.py`
