from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Enum as SAEnum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

from .database import Base

class LedgerType(str, enum.Enum):
    CUSTOMER = "CUSTOMER"
    SUPPLIER = "SUPPLIER"
    EXPENSE = "EXPENSE"
    ASSET = "ASSET"
    LIABILITY = "LIABILITY"
    EQUITY = "EQUITY"
    REVENUE = "REVENUE"

class TransactionType(str, enum.Enum):
    INCOME = "INCOME"
    EXPENSE = "EXPENSE"
    TRANSFER = "TRANSFER"
    JOURNAL = "JOURNAL"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    companies = relationship("Company", back_populates="owner", cascade="all, delete-orphan")

class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("User", back_populates="companies")
    ledgers = relationship("LedgerAccount", back_populates="company", cascade="all, delete-orphan")
    transactions = relationship("Transaction", back_populates="company", cascade="all, delete-orphan")
    invoices = relationship("Invoice", back_populates="company", cascade="all, delete-orphan")

class LedgerAccount(Base):
    __tablename__ = "ledger_accounts"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    name = Column(String, index=True, nullable=False)
    type = Column(SAEnum(LedgerType), nullable=False)
    balance = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company", back_populates="ledgers")
    
    # Relationships for transactions
    debit_transactions = relationship("Transaction", foreign_keys="[Transaction.debit_ledger_id]", back_populates="debit_ledger")
    credit_transactions = relationship("Transaction", foreign_keys="[Transaction.credit_ledger_id]", back_populates="credit_ledger")

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    description = Column(String, nullable=False)
    type = Column(SAEnum(TransactionType), nullable=False)
    amount = Column(Float, nullable=False)
    date = Column(DateTime, default=datetime.utcnow)
    
    debit_ledger_id = Column(Integer, ForeignKey("ledger_accounts.id"), nullable=False)
    credit_ledger_id = Column(Integer, ForeignKey("ledger_accounts.id"), nullable=False)

    company = relationship("Company", back_populates="transactions")
    debit_ledger = relationship("LedgerAccount", foreign_keys=[debit_ledger_id], back_populates="debit_transactions")
    credit_ledger = relationship("LedgerAccount", foreign_keys=[credit_ledger_id], back_populates="credit_transactions")

class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    customer_name = Column(String, nullable=False)
    product_details = Column(String, nullable=False) # JSON string or simple text
    quantity = Column(Integer, nullable=False, default=1)
    price = Column(Float, nullable=False)
    gst_percentage = Column(Float, default=0.0)
    total_amount = Column(Float, nullable=False)
    date = Column(DateTime, default=datetime.utcnow)
    pdf_url = Column(String, nullable=True)

    company = relationship("Company", back_populates="invoices")
