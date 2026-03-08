# SmartLedger AI - Cloud Deployment Guide

This guide details the exact steps to deploy the SmartLedger AI environment online using Vercel, Railway, and Supabase.

---

## 1. Database Setup (Supabase)

Supabase will host your production PostgreSQL database securely.

1. Go to [Supabase](https://supabase.com/).
2. Click **New Project**, choose an organization, and create a strong database password. Keep this password safe.
3. Once provisioned, navigate to **Project Settings** (gear icon) -> **Database**.
4. Scroll to **Connection parameters** and copy the **URI**.
5. *Important*: For SQLAlchemy/asyncpg to work, change the beginning of the URI from `postgresql://` to `postgresql+asyncpg://`.

---

## 2. Backend Deployment (Railway)

Railway will automatically build and host the FastAPI Python backend securely using our provided Dockerfile and `railway.json` configuration.

1. Go to [Railway](https://railway.app/).
2. Click **New Project** -> **Deploy from GitHub repo**.
3. Select your SmartLedger AI repository.
4. **Important**: Since this is a monorepo, immediately go to the new service settings in Railway and set the **Root Directory** to `/backend`.
5. Railway will detect the `Dockerfile` and begin building.
6. Go to **Variables** on the Railway dashboard for the service and add:
   - `DATABASE_URL`: Add the modified connection string you got from Supabase (Step 1).
   - `OPENAI_API_KEY`: Your valid OpenAI API Key.
   - `FRONTEND_URL`: temporarily put `*` (we'll come back and change this after deploying Vercel).
7. Once deployed, Railway will generate a public domain (e.g., `https://smartledger-backend.up.railway.app`). **Copy this URL**.

---

## 3. Frontend Deployment (Vercel)

Vercel natively supports Next.js with zero configuration.

1. Go to [Vercel](https://vercel.com/) and click **Add New Project**.
2. Import your SmartLedger GitHub repository.
3. In the configuration stage, set the **Root Directory** to `frontend`.
4. In the **Environment Variables** section, add:
   - Name: `NEXT_PUBLIC_API_URL`
   - Value: The public domain you copied from Railway (e.g., `https://smartledger-backend.up.railway.app`).
5. Click **Deploy**. Vercel will complete the build and assign you a live frontend domain.

---

## 4. Final Security Check (CORS)

Now that Vercel is live, we need to lock down the backend to prevent unauthorized requests.

1. Find the live domain Vercel assigned to you (e.g., `https://smartledger-123.vercel.app`).
2. Go back to your Railway **Variables** dashboard.
3. Change the `FRONTEND_URL` from `*` to your new Vercel domain.
4. Railway will automatically redeploy the backend with proper CORS security enabled!
