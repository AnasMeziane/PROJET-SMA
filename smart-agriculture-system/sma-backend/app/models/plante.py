"""Plante model — maps to the `plante` table in MySQL."""
from sqlalchemy import Column, Integer, String, Text
from sqlalchemy.orm import relationship

from ..core.database import Base


class Plante(Base):
    __tablename__ = "plante"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nom = Column(String(100))
    Categorie = Column(String(100))
    Description = Column(Text)
    BesoinEau = Column(String(100))

    detections = relationship("DiseaseDetection", back_populates="plante")
    parcelles = relationship("Parcelle", back_populates="plante")
