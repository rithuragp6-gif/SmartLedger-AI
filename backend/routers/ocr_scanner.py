from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
import pytesseract
from PIL import Image
import io
import openai
import os
import json

from .. import models, schemas, auth
from ..database import get_db
from .ledgers import verify_company_ownership

router = APIRouter(prefix="/ocr", tags=["OCR Bill Scanner"])

openai_api_key = os.getenv("OPENAI_API_KEY")
client = openai.AsyncOpenAI(api_key=openai_api_key) if openai_api_key else None

@router.post("/scan")
async def scan_bill(
    company_id: int,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    await verify_company_ownership(company_id, db, current_user)
    
    # 1. Read Image
    try:
        content = await file.read()
        image = Image.open(io.BytesIO(content))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image file")
        
    # 2. Extract Text via Tesseract
    try:
        extracted_text = pytesseract.image_to_string(image)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OCR Engine failed: {str(e)}\nMake sure Tesseract is installed on your system.")
        
    if not extracted_text.strip():
        raise HTTPException(status_code=400, detail="No text found in the image")
        
    # 3. Process with AI to extract structured data
    if not client:
        return {"raw_text": extracted_text, "message": "OpenAI API Key not set. Cannot structure data."}
        
    prompt = f"""
    You are an AI assistant helping extract bill/receipt details.
    Extract the following from the raw OCR text:
    - Vendor Name
    - Date (format YYYY-MM-DD or return null if not found)
    - Total Amount (float)
    - GST/Tax Amount (float, 0 if none)
    - GST Number (if found, else null)
    
    Raw text:
    "{extracted_text[:2000]}"
    
    Return strict JSON: 
    {{"vendor_name": "...", "date": "...", "total_amount": 0.0, "tax_amount": 0.0, "gst_number": "..."}}
    """
    
    try:
        completion = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "system", "content": prompt}],
            response_format={"type": "json_object"}
        )
        return json.loads(completion.choices[0].message.content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI extraction failed: {str(e)}")
