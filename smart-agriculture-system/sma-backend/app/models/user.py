"""User model — maps to the `user` table in MySQL."""
from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship

from ..core.database import Base


class User(Base):
    __tablename__ = "user"

    id = Column(Integer, primary_key=True, autoincrement=True)
    Nom = Column(String(100))
    Email = Column(String(150), unique=True)
    Password = Column(String(255))
    Role = Column(String(50))

    # --- relationships ---
    products = relationship("Product", back_populates="seller", cascade="all, delete-orphan")
    predictions = relationship("Prediction", back_populates="user", cascade="all, delete-orphan")
    detections = relationship("DiseaseDetection", back_populates="user", cascade="all, delete-orphan")
    parcelles = relationship("Parcelle", back_populates="user", cascade="all, delete-orphan")
    recommendations = relationship("Recommendation", back_populates="user", cascade="all, delete-orphan")
    sent_messages = relationship("Message", foreign_keys="Message.expediteur", back_populates="sender", cascade="all, delete-orphan")
    received_messages = relationship("Message", foreign_keys="Message.destinataire", back_populates="receiver", cascade="all, delete-orphan")
