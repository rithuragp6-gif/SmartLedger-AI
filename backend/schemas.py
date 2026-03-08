from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime
from .models import LedgerType, TransactionType

# User
class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: EmailStr
    created_at: datetime
    class Config:
        from_attributes = True

# Token
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# Company
class CompanyBase(BaseModel):
    name: str

class CompanyCreate(CompanyBase):
    pass

class CompanyResponse(CompanyBase):
    id: int
    owner_id: int
    created_at: datetime
    class Config:
        from_attributes = True

# Ledger Account
class LedgerAccountBase(BaseModel):
    name: str
    type: LedgerType
    balance: float = 0.0

class LedgerAccountCreate(LedgerAccountBase):
    company_id: int

class LedgerAccountResponse(LedgerAccountBase):
    id: int
    company_id: int
    created_at: datetime
    class Config:
        from_attributes = True

# Transaction
class TransactionBase(BaseModel):
    description: str
    type: TransactionType
    amount: float
    debit_ledger_id: int
    credit_ledger_id: int

class TransactionCreate(TransactionBase):
    company_id: int

class TransactionResponse(TransactionBase):
    id: int
    company_id: int
    date: datetime
    class Config:
        from_attributes = True

# Invoice
class InvoiceBase(BaseModel):
    customer_name: str
    product_details: str
    quantity: int = 1
    price: float
    gst_percentage: float = 0.0
    total_amount: float

class InvoiceCreate(InvoiceBase):
    company_id: int

class InvoiceResponse(InvoiceBase):
    id: int
    company_id: int
    date: datetime
    pdf_url: Optional[str] = None
    class Config:
        from_attributes = True
