"""Message schemas."""
from datetime import date
from typing import Optional
from pydantic import BaseModel

from .user import UserOut


class MessageCreate(BaseModel):
    receiver_id: int
    product_id: Optional[int] = None
    content: str


class MessageOut(BaseModel):
    id: int
    content: Optional[str] = None
    created_at: Optional[date] = None
    sender_id: Optional[int] = None
    receiver_id: Optional[int] = None
    status: Optional[str] = None
    product_id: Optional[int] = None
    sender: Optional[UserOut] = None
    receiver: Optional[UserOut] = None

    class Config:
        from_attributes = True

    @classmethod
    def from_orm_msg(cls, msg):
        sender = UserOut.from_orm_user(msg.sender) if msg.sender else None
        receiver = UserOut.from_orm_user(msg.receiver) if msg.receiver else None
        return cls(
            id=msg.id, content=msg.contenu, created_at=msg.Date,
            sender_id=msg.expediteur, receiver_id=msg.destinataire,
            status=msg.statusMessage, product_id=msg.produits,
            sender=sender, receiver=receiver,
        )


class ConversationOut(BaseModel):
    user: UserOut
    last_message: Optional[str] = None
    last_message_at: Optional[date] = None
    unread_count: int = 0
