from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from .. import models, schemas, auth
from ..database import get_db
from .ledgers import verify_company_ownership

router = APIRouter(prefix="/transactions", tags=["Transactions"])

@router.post("/", response_model=schemas.TransactionResponse, status_code=status.HTTP_201_CREATED)
async def create_transaction(
    tx: schemas.TransactionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    await verify_company_ownership(tx.company_id, db, current_user)
    
    # Verify ledgers exist in the company
    debit_result = await db.execute(select(models.LedgerAccount).filter(
        models.LedgerAccount.id == tx.debit_ledger_id, 
        models.LedgerAccount.company_id == tx.company_id
    ))
    debit_ledger = debit_result.scalars().first()
    
    credit_result = await db.execute(select(models.LedgerAccount).filter(
        models.LedgerAccount.id == tx.credit_ledger_id, 
        models.LedgerAccount.company_id == tx.company_id
    ))
    credit_ledger = credit_result.scalars().first()
    
    if not debit_ledger or not credit_ledger:
        raise HTTPException(status_code=400, detail="Invalid debit or credit ledger account")
        
    # Create transaction
    new_tx = models.Transaction(
        company_id=tx.company_id,
        description=tx.description,
        type=tx.type,
        amount=tx.amount,
        debit_ledger_id=tx.debit_ledger_id,
        credit_ledger_id=tx.credit_ledger_id
    )
    db.add(new_tx)
    
    # Update ledger balances (simplified double-entry approach)
    # Asset/Expense increase with Debit, decrease with Credit
    # Liability/Equity/Revenue increase with Credit, decrease with Debit
    
    def update_balance(ledger: models.LedgerAccount, amount: float, is_debit: bool):
        if ledger.type in [models.LedgerType.ASSET, models.LedgerType.EXPENSE, models.LedgerType.CUSTOMER]:
            ledger.balance += amount if is_debit else -amount
        else: # LIABILITY, EQUITY, REVENUE, SUPPLIER
            ledger.balance += -amount if is_debit else amount

    update_balance(debit_ledger, tx.amount, is_debit=True)
    update_balance(credit_ledger, tx.amount, is_debit=False)
    
    await db.commit()
    await db.refresh(new_tx)
    return new_tx

@router.get("/company/{company_id}", response_model=List[schemas.TransactionResponse])
async def get_transactions(
    company_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    await verify_company_ownership(company_id, db, current_user)
    
    result = await db.execute(select(models.Transaction).filter(models.Transaction.company_id == company_id).order_by(models.Transaction.date.desc()))
    return result.scalars().all()
