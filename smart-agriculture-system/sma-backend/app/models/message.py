"""Message model — maps to the `message` table in MySQL."""
from sqlalchemy import Column, Integer, String, Date, Text, ForeignKey
from sqlalchemy.orm import relationship

from ..core.database import Base


class Message(Base):
    __tablename__ = "message"

    id = Column(Integer, primary_key=True, autoincrement=True)
    contenu = Column(Text)
    Date = Column(Date)
    expediteur = Column(Integer, ForeignKey("user.id"))
    destinataire = Column(Integer, ForeignKey("user.id"))
    statusMessage = Column(String(50))
    produits = Column(Integer, ForeignKey("product.id"))

    sender = relationship("User", foreign_keys=[expediteur], back_populates="sent_messages")
    receiver = relationship("User", foreign_keys=[destinataire], back_populates="received_messages")
    product = relationship("Product", back_populates="messages")
