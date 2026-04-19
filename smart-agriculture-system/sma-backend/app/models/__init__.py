"""SQLAlchemy ORM models for the Smart Agriculture platform."""
from .user import User
from .product import Product
from .prediction import Prediction
from .disease_detection import DiseaseDetection
from .message import Message
from .news import News
from .plante import Plante
from .parcelle import Parcelle
from .recommendation import Recommendation

__all__ = [
    "User",
    "Product",
    "Prediction",
    "DiseaseDetection",
    "Message",
    "News",
    "Plante",
    "Parcelle",
    "Recommendation",
]
