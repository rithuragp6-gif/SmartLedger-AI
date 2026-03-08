from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/ledgers", tags=["Ledgers"])

async def verify_company_ownership(company_id: int, db: AsyncSession, user: models.User):
    result = await db.execute(
        select(models.Company).filter(models.Company.id == company_id, models.Company.owner_id == user.id)
    )
    if not result.scalars().first():
        raise HTTPException(status_code=403, detail="Not authorized to access this company")

@router.post("/", response_model=schemas.LedgerAccountResponse, status_code=status.HTTP_201_CREATED)
async def create_ledger(
    ledger: schemas.LedgerAccountCreate,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    await verify_company_ownership(ledger.company_id, db, current_user)
    
    new_ledger = models.LedgerAccount(
        company_id=ledger.company_id,
        name=ledger.name,
        type=ledger.type,
        balance=ledger.balance
    )
    db.add(new_ledger)
    await db.commit()
    await db.refresh(new_ledger)
    return new_ledger

@router.get("/company/{company_id}", response_model=List[schemas.LedgerAccountResponse])
async def get_ledgers(
    company_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    await verify_company_ownership(company_id, db, current_user)
    
    result = await db.execute(select(models.LedgerAccount).filter(models.LedgerAccount.company_id == company_id))
    return result.scalars().all()
