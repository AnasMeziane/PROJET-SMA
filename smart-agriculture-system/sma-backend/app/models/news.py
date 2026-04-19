"""News model — maps to the `news` table in MySQL."""
from sqlalchemy import Column, Integer, String, Date, Text

from ..core.database import Base


class News(Base):
    __tablename__ = "news"

    id = Column(Integer, primary_key=True, autoincrement=True)
    title = Column(String(200))
    Content = Column(Text)
    Image = Column(String(255))
    Categorie = Column(String(100))
    Date = Column(Date)
    Source = Column(String(150))
