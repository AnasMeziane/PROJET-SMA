"""Parcelle model — maps to the `parcelle` table in MySQL."""
from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship

from ..core.database import Base


class Parcelle(Base):
    __tablename__ = "parcelle"

    id = Column(Integer, primary_key=True, autoincrement=True)
    Nom = Column(String(100))
    Localisation = Column(String(150))
    Surface = Column(String(50))
    TypeSol = Column(String(100))
    Humidite = Column(Float)
    ph = Column(Float)
    Temperature = Column(Float)
    TypeArrosage = Column(String(100))
    PlantId = Column(Integer, ForeignKey("plante.id"))
    UserId = Column(Integer, ForeignKey("user.id"))

    plante = relationship("Plante", back_populates="parcelles")
    user = relationship("User", back_populates="parcelles")
