from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/companies", tags=["Companies"])

@router.post("/", response_model=schemas.CompanyResponse, status_code=status.HTTP_201_CREATED)
async def create_company(
    company: schemas.CompanyCreate, 
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    new_company = models.Company(name=company.name, owner_id=current_user.id)
    db.add(new_company)
    await db.commit()
    await db.refresh(new_company)
    return new_company

@router.get("/", response_model=List[schemas.CompanyResponse])
async def get_companies(
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    result = await db.execute(select(models.Company).filter(models.Company.owner_id == current_user.id))
    return result.scalars().all()

@router.get("/{company_id}", response_model=schemas.CompanyResponse)
async def get_company(
    company_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    result = await db.execute(
        select(models.Company)
        .filter(models.Company.id == company_id, models.Company.owner_id == current_user.id)
    )
    company = result.scalars().first()
    if not company:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Company not found")
    return company
