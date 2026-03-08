# SmartLedger AI - Production Deployment Guide

This document outlines how to deploy the SmartLedger AI full-stack application for production using modern Cloud/SaaS providers.

## Architecture Overview

- **Frontend**: Next.js 14+ (Deployed to [Vercel](https://vercel.com/))
- **Backend**: Python FastAPI (Deployed to [Render](https://render.com/) or [Railway](https://railway.app/))
- **Database**: PostgreSQL (Deployed to [Supabase](https://supabase.com/) or [Neon](https://neon.tech/))

---

## 1. Database Setup (Supabase / Neon)

1. Create a new account/project on your preferred provider.
2. Provision a new PostgreSQL database.
3. Retrieve your **Connection String** (URI format).
   * It will look something like: `postgresql://user:password@hostname/dbname`
   * **Important for asyncpg**: If your provider gives you a `postgresql://` URL, you may need to amend it to `postgresql+asyncpg://` for the FastAPI backend backend to connect correctly.

---

## 2. Backend Deployment (Render / Railway)

We recommend using Docker-based deployment for the backend.

### Using Render
1. Create a new "Web Service".
2. Link your GitHub repository.
3. Set the **Root Directory** to `backend`.
4. Render will automatically detect the Dockerfile (if present) or you can use their native Python environment.
   * **Build Command**: `pip install -r requirements.txt`
   * **Start Command**: `uvicorn main:app --host 0.0.0.0 --port 8000`
5. **Environment Variables**:
   * `DATABASE_URL`: Add the connection string you got from Step 1.
   * `OPENAI_API_KEY`: Your valid OpenAI API Key.
   * `FRONTEND_URL`: (Set this *after* deploying the frontend, e.g., `https://smartledger-ai.vercel.app`) - or use `*` temporarily.

### Using Railway
1. Click "New Project" -> "Deploy from GitHub repo".
2. Select the repository. Railway will scan and build the backend.
3. Go to the service variables and add `DATABASE_URL`, `OPENAI_API_KEY`, and `FRONTEND_URL`.
4. Ensure the start command is `uvicorn main:app --host 0.0.0.0 --port $PORT`.

---

## 3. Frontend Deployment (Vercel)

Vercel is the easiest place to host a Next.js application.

1. Go to [Vercel](https://vercel.com/) and click "Add New Project".
2. Import your GitHub repository.
3. Set the **Root Directory** to `frontend`.
4. **Environment Variables**:
   * Add `NEXT_PUBLIC_API_URL` and set it to the URL of your deployed backend from Step 2 (e.g., `https://my-backend-service.onrender.com`).
5. Click **Deploy**.

---

## 4. Final Verification

1. Ensure the `FRONTEND_URL` environment variable is correctly set on your Backend to allow CORS from your Vercel domain.
2. Go to your frontend URL.
3. Perform a test:
   - Create a Ledger.
   - Run an AI transaction entry to confirm OpenAI connectivity.
   - Verify the Dashboard charts load correctly.

---

## Local Docker Deployment (Alternative)

If you prefer to host it entirely yourself on a VPS using Docker:

1. Clone the repository on your server.
2. Copy `.env.example` to `.env` in both `frontend/` and `backend/`.
3. Update variables inside those `.env` files.
4. Run:
   ```bash
   docker-compose up -d --build
   ```
5. The application will be running on `http://your-server-ip:3000`.
