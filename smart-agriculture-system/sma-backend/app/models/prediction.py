"""Prediction model — maps to the `prediction` table in MySQL."""
from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey
from sqlalchemy.orm import relationship

from ..core.database import Base


class Prediction(Base):
    __tablename__ = "prediction"

    id = Column(Integer, primary_key=True, autoincrement=True)
    Date = Column(Date)
    RendementPrevue = Column(Float)
    RisK = Column(String(100))
    Profits = Column(Float)
    CropType = Column(String(100))
    LandArea = Column(Float)
    SoilType = Column(String(100))
    IrrigationType = Column(String(100))
    Location = Column(String(200))
    Temperature = Column(Float)
    Humidity = Column(Float)
    Rainfall = Column(Float)
    ProductId = Column(Integer, ForeignKey("product.id"))
    UserId = Column(Integer, ForeignKey("user.id"))

    user = relationship("User", back_populates="predictions")
    product = relationship("Product", back_populates="predictions")
    recommendations = relationship("Recommendation", back_populates="prediction")
