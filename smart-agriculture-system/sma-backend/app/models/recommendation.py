"""Recommendation model — maps to the `recommendation` table in MySQL."""
from sqlalchemy import Column, Integer, Date, Text, ForeignKey
from sqlalchemy.orm import relationship

from ..core.database import Base


class Recommendation(Base):
    __tablename__ = "recommendation"

    id = Column(Integer, primary_key=True, autoincrement=True)
    ConseilIrrigation = Column(Text)
    ConseilEngrais = Column(Text)
    ConseilPlantation = Column(Text)
    TempsRecolte = Column(Date)
    AmeliorationRendement = Column(Text)
    PredictionId = Column(Integer, ForeignKey("prediction.id"))
    UserId = Column(Integer, ForeignKey("user.id"))

    prediction = relationship("Prediction", back_populates="recommendations")
    user = relationship("User", back_populates="recommendations")
