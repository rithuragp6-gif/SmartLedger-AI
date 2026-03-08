import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .database import engine, Base
from .routers import auth, companies, ledgers, transactions, ai_transactions, ocr_scanner, reports, invoices

app = FastAPI(title="SmartLedger AI API")

# Configure CORS dynamically from environment, defaulting to widespread local/dev access
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
allowed_origins = [frontend_url] if frontend_url != "*" else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve static files for invoices
import os
os.makedirs("static", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

# Include Routers
app.include_router(auth.router)
app.include_router(companies.router)
app.include_router(ledgers.router)
app.include_router(transactions.router)
app.include_router(ai_transactions.router)
app.include_router(ocr_scanner.router)
app.include_router(reports.router)
app.include_router(invoices.router)

@app.on_event("startup")
async def startup_event():
    # Attempt to create tables on startup
    async with engine.begin() as conn:
        # Note: In production you should use Alembic for migrations
        # await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

@app.get("/")
async def root():
    return {"message": "Welcome to SmartLedger AI API"}
