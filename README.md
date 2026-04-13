# University Academic Management System

A production-ready robust full-stack solution serving administrators and students for tracking performance, managing academic records, predicting risk, and visualizing internal demographics.

## Features

- **Role-Based Authentication**: Native student and administrator secure entryways using JWT mechanisms.
- **Deep Academic Analytics**: Predictively computes student persistence and SGPA records internally.
- **Unified Clean Dashboard**: A modern, clean layout bridging complex stats gracefully.
- **Seamless Integrations**: Natively constructed to easily deploy parallel onto Vercel and Render environments via Vite and FastAPI respectively.

## Tech Stack

- **Frontend**: React, Vite, Recharts, TailwindCSS, Lucide.
- **Backend**: Python, FastAPI, SQLAlchemy, Passlib.
- **Database**: PostgreSQL (Configured for Supabase).

## Deployment Steps

1. Configure **Supabase**. Push Postgres string to `DATABASE_URL` internally inside Render's Variables list.
2. Initialize **Render** mapping backend pipeline via Build Command `pip install -r requirements.txt` and Start Command `uvicorn main:app --host 0.0.0.0 --port 10000`. Set Root Directory to `backend/`.
3. Link **Vercel** mapping Root Config to `frontend/`. Establish Environment Variable `VITE_API_URL` explicitly setting it as the live Render server outbound link. 

## Demo Credentials

### Student:
**Login ID:** `student1`
**Password:** `student123`

### Admin:
**Login ID:** `admin1`
**Password:** `admin123`
