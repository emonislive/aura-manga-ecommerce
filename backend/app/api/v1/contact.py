from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from app.db.session import get_db
from app.models.models import ContactMessage

router = APIRouter(prefix="/contact", tags=["Contact"])

class ContactMessageCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    subject: str = Field("", max_length=200)
    message: str = Field(..., min_length=1, max_length=5000)

class ContactMessageOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    subject: str = ""
    message: str
    created_at: datetime

    model_config = {"from_attributes": True}

@router.post("", response_model=ContactMessageOut)
def create_contact_message(
    payload: ContactMessageCreate,
    db: Session = Depends(get_db),
):
    message = ContactMessage(
        name=payload.name.strip(),
        email=payload.email,
        subject=payload.subject.strip(),
        message=payload.message.strip(),
    )
    db.add(message)
    db.commit()
    db.refresh(message)
    return message
