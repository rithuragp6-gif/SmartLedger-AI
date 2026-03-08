from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
import openai
import os
import json

from .. import models, schemas, auth
from ..database import get_db
from .ledgers import verify_company_ownership

router = APIRouter(prefix="/ai", tags=["AI Integration"])

# Set up OpenAI client
openai_api_key = os.getenv("OPENAI_API_KEY")
client = openai.AsyncOpenAI(api_key=openai_api_key) if openai_api_key else None

class AITransactionRequest(schemas.BaseModel):
    company_id: int
    text: str

@router.post("/transaction", response_model=schemas.TransactionResponse)
async def process_natural_language_transaction(
    req: AITransactionRequest,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    await verify_company_ownership(req.company_id, db, current_user)
    
    if not client:
        raise HTTPException(status_code=500, detail="OpenAI API key not configured")
        
    # Get all ledgers for this company to help the AI map correctly
    ledgers_result = await db.execute(select(models.LedgerAccount).filter(models.LedgerAccount.company_id == req.company_id))
    ledgers = ledgers_result.scalars().all()
    ledger_context = "\n".join([f"ID: {l.id}, Name: {l.name}, Type: {l.type}" for l in ledgers])
    
    prompt = f"""
    You are an AI accounting assistant. The user provides a natural language transaction description.
    Map this transaction to the exact existing double-entry ledgers.
    Available Ledgers:
    {ledger_context}
    
    User Input: "{req.text}"
    
    Determine:
    1. Transaction type (INCOME, EXPENSE, TRANSFER, JOURNAL)
    2. The exact debit ledger ID
    3. The exact credit ledger ID
    4. The amount involved (float)
    5. A short clean description
    
    Respond STRICTLY in JSON format with the keys:
    {{"description": "...", "type": "...", "amount": 0.0, "debit_ledger_id": 0, "credit_ledger_id": 0}}
    """
    
    try:
        completion = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "system", "content": prompt}],
            response_format={"type": "json_object"}
        )
        ai_data = json.loads(completion.choices[0].message.content)
        
        # Now create the transaction exactly like a normal one
        from .transactions import create_transaction
        
        tx_create = schemas.TransactionCreate(
            company_id=req.company_id,
            description=ai_data["description"],
            type=ai_data["type"],
            amount=float(ai_data["amount"]),
            debit_ledger_id=int(ai_data["debit_ledger_id"]),
            credit_ledger_id=int(ai_data["credit_ledger_id"])
        )
        
        return await create_transaction(tx=tx_create, db=db, current_user=current_user)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI Processing Error: {str(e)}")

class AIChatRequest(schemas.BaseModel):
    company_id: int
    question: str

@router.post("/chat")
async def ai_chatbot(
    req: AIChatRequest,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    await verify_company_ownership(req.company_id, db, current_user)
    
    if not client:
        raise HTTPException(status_code=500, detail="OpenAI API key not configured")
        
    # Simplified Context: Fetch all ledgers and recent transactions
    ledgers_result = await db.execute(select(models.LedgerAccount).filter(models.LedgerAccount.company_id == req.company_id))
    ledgers = ledgers_result.scalars().all()
    ledger_data = [{"name": l.name, "balance": l.balance, "type": l.type} for l in ledgers]
    
    tx_result = await db.execute(select(models.Transaction).filter(models.Transaction.company_id == req.company_id).order_by(models.Transaction.date.desc()).limit(20))
    transactions = tx_result.scalars().all()
    tx_data = [{"description": t.description, "amount": t.amount, "date": str(t.date)} for t in transactions]
    
    prompt = f"""
    You are an expert accounting assistant for SmartLedger AI.
    Answer the user's question based strictly on their financial data provided below:
    
    Ledgers: {json.dumps(ledger_data)}
    Recent Transactions: {json.dumps(tx_data)}
    
    User Question: "{req.question}"
    """
    
    try:
        completion = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "system", "content": prompt}]
        )
        return {"answer": completion.choices[0].message.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
