from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func

from .. import models, auth
from ..database import get_db
from .ledgers import verify_company_ownership

router = APIRouter(prefix="/reports", tags=["Financial Reports"])

@router.get("/dashboard/{company_id}")
async def get_dashboard_summary(
    company_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    await verify_company_ownership(company_id, db, current_user)
    
    # Get all ledgers
    result = await db.execute(select(models.LedgerAccount).filter(models.LedgerAccount.company_id == company_id))
    ledgers = result.scalars().all()
    
    total_revenue = sum([l.balance for l in ledgers if l.type == models.LedgerType.REVENUE])
    total_expenses = sum([l.balance for l in ledgers if l.type == models.LedgerType.EXPENSE])
    net_profit = total_revenue - total_expenses
    
    total_receivables = sum([l.balance for l in ledgers if l.type == models.LedgerType.CUSTOMER])
    total_payables = sum([l.balance for l in ledgers if l.type == models.LedgerType.SUPPLIER])
    
    # Recent Transactions
    tx_result = await db.execute(select(models.Transaction).filter(models.Transaction.company_id == company_id).order_by(models.Transaction.date.desc()).limit(5))
    recent_txs = tx_result.scalars().all()
    
    return {
        "summary": {
            "total_revenue": total_revenue,
            "total_expenses": total_expenses,
            "net_profit": net_profit,
            "receivables": total_receivables,
            "payables": total_payables
        },
        "recent_transactions": [
            {
                "id": t.id,
                "description": t.description,
                "amount": t.amount,
                "type": t.type,
                "date": t.date
            } for t in recent_txs
        ]
    }

@router.get("/balance-sheet/{company_id}")
async def get_balance_sheet(
    company_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    await verify_company_ownership(company_id, db, current_user)
    
    result = await db.execute(select(models.LedgerAccount).filter(models.LedgerAccount.company_id == company_id))
    ledgers = result.scalars().all()
    
    assets = [{"name": l.name, "balance": l.balance} for l in ledgers if l.type in [models.LedgerType.ASSET, models.LedgerType.CUSTOMER]]
    liabilities = [{"name": l.name, "balance": l.balance} for l in ledgers if l.type in [models.LedgerType.LIABILITY, models.LedgerType.SUPPLIER]]
    equity = [{"name": l.name, "balance": l.balance} for l in ledgers if l.type == models.LedgerType.EQUITY]
    
    total_assets = sum(a["balance"] for a in assets)
    total_liabilities = sum(li["balance"] for li in liabilities)
    total_equity = sum(e["balance"] for e in equity)
    
    # Add retained earnings (Net profit)
    total_revenue = sum([l.balance for l in ledgers if l.type == models.LedgerType.REVENUE])
    total_expenses = sum([l.balance for l in ledgers if l.type == models.LedgerType.EXPENSE])
    retained_earnings = total_revenue - total_expenses
    
    return {
        "assets": assets,
        "liabilities": liabilities,
        "equity": equity,
        "retained_earnings": retained_earnings,
        "total_assets": total_assets,
        "total_liabilities_and_equity": total_liabilities + total_equity + retained_earnings
    }
