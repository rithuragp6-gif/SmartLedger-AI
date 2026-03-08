# SmartLedger AI

SmartLedger AI is a modern, AI-powered accounting and financial management web application. It simplifies common bookkeeping tasks with natural language processing, automated entry generation, and comprehensive financial reporting. 

## Features

- **Global Navigation Sidebar:** Seamlessly navigate between ledgers, transactions, and reports.
- **AI Quick Entry:** Transform natural language input (like "Paid $100 for AWS hosting") into categorized debit and credit transactions instantly.
- **Ledger Management:** Create and maintain standard chart-of-account items (Assets, Liabilities, Income, Expenses, Equity).
- **Automated Data Reporting:** Visualize financial health with responsive P&L and Balance Sheet dashboards.
- **Real-time Toasts:** Non-intrusive notifications across the application for successes and errors.

## Architecture

This project is structured as a full-stack monorepo containing two main decoupled modules:

- **Frontend (`/frontend`)**: A React application built with Next.js (App Router format), Tailwind CSS for styling, and Recharts for data visualization. 
- **Backend (`/backend`)**: A robust Python FastAPI service utilizing SQLAlchemy and asyncpg to communicate asynchronously with a PostgreSQL database. 
- **Database (`docker-compose.yml`)**: PostgreSQL 15 running in a container, storing relational financial ledger data.

## Tech Stack

### Frontend
- Next.js 14+ (React)
- Tailwind CSS
- Recharts (Dashboards)
- TypeScript

### Backend
- Python 3.9+
- FastAPI
- SQLAlchemy + asyncpg
- OpenAI API (for GPT query processing)
- Uvicorn (ASGI server)

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- Python 3.9+
- Docker & Docker Compose (for running the local database/full stack)
- OpenAI API Key (if you are utilizing the AI-Entry capability)

### 1. Environment Configuration

You must set up environment variables for both the frontend and backend. 

**Backend (`/backend/`)**
Copy `.env.example` to `.env` and configure your credentials:
```sh
cp backend/.env.example backend/.env
```
Ensure your database URI and OpenAI key are correct inside `backend/.env`.

**Frontend (`/frontend/`)**
Copy `.env.example` to `.env` and specify where your backend is hosted:
```sh
cp frontend/.env.example frontend/.env
```

### 2. Local Setup (Using Docker for everything)

The easiest way to boot the entire stack (Postgres + FastAPI + Next.js) locally is via Docker Compose:

```sh
docker-compose up -d --build
```
- The frontend will be available at: http://localhost:3000
- The backend API will be available at: http://localhost:8000

### 3. Local Setup (Manual Execution)

If you prefer to run the services natively:

**Database**
```sh
docker-compose up -d db
```

**Backend**
```sh
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend**
```sh
cd frontend
npm install
npm run dev
```

## Deployment

Preparing this mono-repo for a production deployment requires distributing the respective pieces:

1. **Frontend**: Point [Vercel](https://vercel.com/) at the `/frontend` root directory and supply `NEXT_PUBLIC_API_URL` matching your live backend.
2. **Backend**: Point [Render](https://render.com/) or [Railway](https://railway.app/) to the `/backend` root directory. Provide `DATABASE_URL`, `FRONTEND_URL`, and `OPENAI_API_KEY`.
3. **Database**: Provision a managed PostgreSQL database through [Supabase](https://supabase.com/) or [Neon](https://neon.tech/) and extract the URI.

For highly detailed instructions, consult the [`DEPLOYMENT.md`](./DEPLOYMENT.md) guide included at the root of the project.
