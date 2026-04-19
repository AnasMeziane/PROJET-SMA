"""DiseaseDetection model — maps to the `detectionmaladie` table in MySQL."""
from sqlalchemy import Column, Integer, String, Date, Text, Float, ForeignKey
from sqlalchemy.orm import relationship

from ..core.database import Base


class DiseaseDetection(Base):
    __tablename__ = "detectionmaladie"

    id = Column(Integer, primary_key=True, autoincrement=True)
    NomMaladie = Column(String(100))
    Description = Column(Text)
    Date = Column(Date)
    NiveauGravite = Column(String(50))
    Solution = Column(Text)
    Symptome = Column(Text)
    Prevention = Column(Text, nullable=True)
    ImagePath = Column(String(255), nullable=True)
    ConfidenceScore = Column(Float, nullable=True)
    PlantId = Column(Integer, ForeignKey("plante.id"), nullable=True)
    UserId = Column(Integer, ForeignKey("user.id"))

    user = relationship("User", back_populates="detections")
    plante = relationship("Plante", back_populates="detections")
