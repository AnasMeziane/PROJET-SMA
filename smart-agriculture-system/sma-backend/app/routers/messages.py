"""Messaging router — conversations between buyers and sellers."""
from datetime import date
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_, and_, func
from sqlalchemy.orm import Session, joinedload

from ..core.database import get_db
from ..core.dependencies import get_current_user
from ..models.user import User
from ..models.message import Message
from ..schemas.message import MessageCreate, MessageOut, ConversationOut
from ..schemas.user import UserOut

router = APIRouter(prefix="/messages", tags=["Messages"])


@router.post("/", response_model=MessageOut, status_code=status.HTTP_201_CREATED)
def send_message(
    data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Send a message to another user."""
    if data.receiver_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vous ne pouvez pas vous envoyer un message",
        )

    receiver = db.query(User).filter(User.id == data.receiver_id).first()
    if not receiver:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Destinataire non trouvé")

    message = Message(
        expediteur=current_user.id,
        destinataire=data.receiver_id,
        produits=data.product_id,
        contenu=data.content,
        Date=date.today(),
        statusMessage="non_lu",
    )
    db.add(message)
    db.commit()
    db.refresh(message)

    msg = db.query(Message).options(
        joinedload(Message.sender),
        joinedload(Message.receiver),
    ).filter(Message.id == message.id).first()
    return MessageOut.from_orm_msg(msg)


@router.get("/unread-count")
def get_unread_count(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get total unread message count for the current user."""
    count = (
        db.query(func.count(Message.id))
        .filter(
            Message.destinataire == current_user.id,
            Message.statusMessage == "non_lu",
        )
        .scalar()
    )
    return {"unread_count": count or 0}


@router.get("/conversations", response_model=List[ConversationOut])
def get_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all conversations for the current user."""
    sent_to = (
        db.query(Message.destinataire.label("other_id"))
        .filter(Message.expediteur == current_user.id)
        .distinct()
    )
    received_from = (
        db.query(Message.expediteur.label("other_id"))
        .filter(Message.destinataire == current_user.id)
        .distinct()
    )
    all_contacts = sent_to.union(received_from).subquery()

    conversations = []
    contact_ids = [row.other_id for row in db.query(all_contacts.c.other_id).all()]

    for contact_id in contact_ids:
        contact = db.query(User).filter(User.id == contact_id).first()
        if not contact:
            continue

        last_msg = (
            db.query(Message)
            .filter(
                or_(
                    and_(Message.expediteur == current_user.id, Message.destinataire == contact_id),
                    and_(Message.expediteur == contact_id, Message.destinataire == current_user.id),
                )
            )
            .order_by(Message.id.desc())
            .first()
        )

        unread = (
            db.query(func.count(Message.id))
            .filter(
                Message.expediteur == contact_id,
                Message.destinataire == current_user.id,
                Message.statusMessage == "non_lu",
            )
            .scalar()
        )

        if last_msg:
            conversations.append(
                ConversationOut(
                    user=UserOut.from_orm_user(contact),
                    last_message=last_msg.contenu,
                    last_message_at=last_msg.Date,
                    unread_count=unread or 0,
                )
            )

    conversations.sort(key=lambda c: str(c.last_message_at or ""), reverse=True)
    return conversations


@router.get("/{user_id}", response_model=List[MessageOut])
def get_conversation_messages(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all messages in a conversation with a specific user."""
    messages = (
        db.query(Message)
        .options(joinedload(Message.sender), joinedload(Message.receiver))
        .filter(
            or_(
                and_(Message.expediteur == current_user.id, Message.destinataire == user_id),
                and_(Message.expediteur == user_id, Message.destinataire == current_user.id),
            )
        )
        .order_by(Message.id.asc())
        .all()
    )

    # Mark received messages as read
    db.query(Message).filter(
        Message.expediteur == user_id,
        Message.destinataire == current_user.id,
        Message.statusMessage == "non_lu",
    ).update({"statusMessage": "lu"})
    db.commit()

    return [MessageOut.from_orm_msg(m) for m in messages]
