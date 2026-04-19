"""Product model — maps to the `product` table in MySQL."""
from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey
from sqlalchemy.orm import relationship

from ..core.database import Base


class Product(Base):
    __tablename__ = "product"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nom = Column("nom", String(100))
    prix = Column(Float)
    quantite = Column(Integer)
    description = Column(Text)
    Status = Column(String(50))
    image_path = Column(String(255), nullable=True)
    category = Column(String(100), nullable=True)
    unit = Column(String(50), nullable=True)
    location = Column(String(150), nullable=True)
    UserId = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"))

    seller = relationship("User", back_populates="products")
    predictions = relationship("Prediction", back_populates="product")
    messages = relationship("Message", back_populates="product")
