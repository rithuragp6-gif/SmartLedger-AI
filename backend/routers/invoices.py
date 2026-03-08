from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
import os
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter

from .. import models, schemas, auth
from ..database import get_db
from .ledgers import verify_company_ownership

router = APIRouter(prefix="/invoices", tags=["Invoices"])

PDF_DIR = "static/invoices"
os.makedirs(PDF_DIR, exist_ok=True)

@router.post("/", response_model=schemas.InvoiceResponse, status_code=status.HTTP_201_CREATED)
async def create_invoice(
    invoice: schemas.InvoiceCreate,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    await verify_company_ownership(invoice.company_id, db, current_user)
    
    new_inv = models.Invoice(
        company_id=invoice.company_id,
        customer_name=invoice.customer_name,
        product_details=invoice.product_details,
        quantity=invoice.quantity,
        price=invoice.price,
        gst_percentage=invoice.gst_percentage,
        total_amount=invoice.total_amount
    )
    db.add(new_inv)
    await db.commit()
    await db.refresh(new_inv)
    
    # Generate PDF
    pdf_filename = f"invoice_{new_inv.id}.pdf"
    pdf_path = os.path.join(PDF_DIR, pdf_filename)
    
    c = canvas.Canvas(pdf_path, pagesize=letter)
    c.drawString(100, 750, "SmartLedger AI - Invoice")
    c.drawString(100, 730, f"Invoice ID: {new_inv.id}")
    c.drawString(100, 710, f"Customer: {new_inv.customer_name}")
    c.drawString(100, 690, f"Product: {new_inv.product_details}")
    c.drawString(100, 670, f"Quantity: {new_inv.quantity} | Price: {new_inv.price}")
    c.drawString(100, 650, f"GST: {new_inv.gst_percentage}%")
    c.drawString(100, 630, f"Total Amount: ${new_inv.total_amount:.2f}")
    c.save()
    
    # Update DB with URL
    new_inv.pdf_url = f"/static/invoices/{pdf_filename}"
    await db.commit()
    await db.refresh(new_inv)
    
    return new_inv

@router.get("/company/{company_id}", response_model=List[schemas.InvoiceResponse])
async def get_invoices(
    company_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    await verify_company_ownership(company_id, db, current_user)
    
    result = await db.execute(select(models.Invoice).filter(models.Invoice.company_id == company_id).order_by(models.Invoice.date.desc()))
    return result.scalars().all()
