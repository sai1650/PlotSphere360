from typing import List, Optional
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import Message, User
from app.core.permissions import get_current_user_payload

router = APIRouter(prefix="/messages", tags=["Messaging & Collaboration"])

class MessageSend(BaseModel):
    conversation_channel_id: str = "chan_vance_builder"
    recipient_id: str
    content: str
    attachment_urls: List[str] = []

@router.get("/{channel_id}")
def get_channel_messages(channel_id: str, db: Session = Depends(get_db)):
    msgs = (
        db.query(Message)
        .filter(Message.conversation_channel_id == channel_id)
        .order_by(Message.sent_at.asc())
        .all()
    )
    return [
        {
            "id": m.id,
            "channel_id": m.conversation_channel_id,
            "sender_id": m.sender_id,
            "sender_name": m.sender.full_name if m.sender else "User",
            "recipient_id": m.recipient_id,
            "content": m.content,
            "attachment_urls": m.attachment_urls or [],
            "is_read": m.is_read,
            "sent_at": m.sent_at.isoformat()
        }
        for m in msgs
    ]

@router.post("")
def send_message(
    data: MessageSend,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    sender_id = payload.get("sub", "usr_client")
    msg = Message(
        conversation_channel_id=data.conversation_channel_id,
        sender_id=sender_id,
        recipient_id=data.recipient_id,
        content=data.content,
        attachment_urls=data.attachment_urls
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)

    # If client writes to builder, persist an intelligent builder response in the database
    reply_msg = None
    if sender_id == "usr_client" and data.recipient_id == "usr_builder":
        content_lower = data.content.lower()
        if "visit" in content_lower or "site" in content_lower:
            reply_text = "Hello! You are always welcome to visit the site. Saturday between 10:00 AM and 1:00 PM is ideal. Engineer Kavita Reddy will have safety helmets ready for your family."
        elif "marble" in content_lower or "floor" in content_lower:
            reply_text = "The imported White Statuario Italian marble is currently being dry-laid for vein matching in the living atrium. Polishing will begin immediately after moisture sign-off."
        elif "cost" in content_lower or "quote" in content_lower or "budget" in content_lower:
            reply_text = "Our quotation includes a fixed-price guarantee with no escalation. Every category is itemized under CSI standards with zero hidden contractor charges."
        elif "ceiling" in content_lower or "photo" in content_lower:
            reply_text = "I have updated the site gallery with new photographs of the 20-foot atrium ceiling channels. You can inspect them directly in your My Home Progress tab."
        else:
            reply_text = f"Thank you for your message! Our site team has recorded: '{data.content}'. We are inspecting the details and will update your progress ledger promptly."
        
        reply_record = Message(
            conversation_channel_id=data.conversation_channel_id,
            sender_id="usr_builder",
            recipient_id=sender_id,
            content=reply_text,
            is_read=False
        )
        db.add(reply_record)
        db.commit()
        db.refresh(reply_record)
        reply_msg = {
            "id": reply_record.id,
            "channel_id": reply_record.conversation_channel_id,
            "sender_id": reply_record.sender_id,
            "sender_name": reply_record.sender.full_name if reply_record.sender else "C. Venkatesh Rao (Sri Balaji Mega Infra)",
            "content": reply_record.content,
            "attachment_urls": [],
            "sent_at": reply_record.sent_at.isoformat()
        }

    return {
        "id": msg.id,
        "channel_id": msg.conversation_channel_id,
        "sender_id": msg.sender_id,
        "sender_name": msg.sender.full_name if msg.sender else "You",
        "content": msg.content,
        "attachment_urls": msg.attachment_urls,
        "sent_at": msg.sent_at.isoformat(),
        "reply": reply_msg
    }
