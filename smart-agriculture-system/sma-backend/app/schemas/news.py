"""News schemas."""
from datetime import date
from typing import Optional
from pydantic import BaseModel


class NewsCreate(BaseModel):
    title: str
    content: str
    category: Optional[str] = None
    source: Optional[str] = None


class NewsUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None
    source: Optional[str] = None


class NewsOut(BaseModel):
    id: int
    title: Optional[str] = None
    content: Optional[str] = None
    image_path: Optional[str] = None
    category: Optional[str] = None
    created_at: Optional[date] = None
    source: Optional[str] = None

    class Config:
        from_attributes = True

    @classmethod
    def from_orm_news(cls, article):
        return cls(
            id=article.id,
            title=article.title,
            content=article.Content,
            image_path=article.Image,
            category=article.Categorie,
            created_at=article.Date,
            source=article.Source,
        )
