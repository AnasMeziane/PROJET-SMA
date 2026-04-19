"""News & Information router."""
import os
from datetime import date
from typing import List, Optional

import httpx
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..core.database import get_db
from ..core.dependencies import get_current_user, get_current_admin
from ..models.user import User
from ..models.news import News
from ..schemas.news import NewsCreate, NewsUpdate, NewsOut
from ..utils.file_upload import save_upload_file

router = APIRouter(prefix="/news", tags=["News & Information"])

FIELD_MAP = {"content": "Content", "category": "Categorie", "source": "Source"}

NEWS_API_KEY = os.getenv("NEWS_API_KEY", "")
NEWS_API_URL = "https://newsapi.org/v2/everything"


# --------------- External News API (MUST be before /{news_id}) ---------------

class NewsImport(BaseModel):
    title: str
    content: str
    source: Optional[str] = None
    category: Optional[str] = None
    image_url: Optional[str] = None


@router.get("/external/fetch")
async def fetch_external_news(
    query: str = Query("agriculture maroc", description="Search query"),
    page_size: int = Query(10, ge=1, le=20),
    current_user: User = Depends(get_current_admin),
):
    """Fetch agricultural news from NewsAPI (admin only)."""
    if not NEWS_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Clé API NewsAPI non configurée. Définissez NEWS_API_KEY dans les variables d'environnement.",
        )

    # Force Moroccan context
    morocco_keywords = ["maroc", "marocain", "marocaine", "morocco", "moroccan"]
    q_lower = query.lower()
    if not any(kw in q_lower for kw in morocco_keywords):
        query = f"{query} maroc"

    params = {
        "q": query,
        "pageSize": page_size,
        "sortBy": "publishedAt",
        "language": "fr",
        "apiKey": NEWS_API_KEY,
    }

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.get(NEWS_API_URL, params=params)
            data = resp.json()

        if data.get("status") != "ok":
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=data.get("message", "Erreur NewsAPI"),
            )

        articles = []
        for art in data.get("articles", []):
            articles.append({
                "title": art.get("title", ""),
                "content": art.get("description") or art.get("content", ""),
                "source": art.get("source", {}).get("name", ""),
                "image_url": art.get("urlToImage"),
                "url": art.get("url"),
                "published_at": art.get("publishedAt", "")[:10] if art.get("publishedAt") else None,
            })
        return {"articles": articles, "total": data.get("totalResults", 0)}

    except httpx.HTTPError as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Erreur de connexion à NewsAPI: {str(e)}",
        )


@router.post("/external/import", response_model=NewsOut, status_code=status.HTTP_201_CREATED)
def import_external_news(
    data: NewsImport,
    current_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Import an external news article into local DB (admin only)."""
    article = News(
        title=data.title,
        Content=data.content,
        Categorie=data.category,
        Source=data.source or "Source externe",
        Image=data.image_url,
        Date=date.today(),
    )
    db.add(article)
    db.commit()
    db.refresh(article)
    return NewsOut.from_orm_news(article)


# --------------- Local CRUD ---------------

@router.post("/", response_model=NewsOut, status_code=status.HTTP_201_CREATED)
def create_news(
    data: NewsCreate,
    current_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Create a news article (admin only)."""
    article = News(
        title=data.title,
        Content=data.content,
        Categorie=data.category,
        Source=data.source or current_user.Nom,
        Date=date.today(),
    )
    db.add(article)
    db.commit()
    db.refresh(article)
    return NewsOut.from_orm_news(article)


@router.post("/{news_id}/image", response_model=NewsOut)
async def upload_news_image(
    news_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Upload an image for a news article (admin only)."""
    article = db.query(News).filter(News.id == news_id).first()
    if not article:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article non trouvé")

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Le fichier doit être une image")

    image_path = await save_upload_file(file, subfolder="news")
    article.Image = image_path
    db.commit()
    db.refresh(article)
    return NewsOut.from_orm_news(article)


@router.get("/", response_model=List[NewsOut])
def list_news(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """List all news articles. No auth required."""
    query = db.query(News)

    if category:
        query = query.filter(News.Categorie == category)
    if search:
        query = query.filter(News.title.ilike(f"%{search}%"))

    articles = query.order_by(News.id.desc()).offset(skip).limit(limit).all()
    return [NewsOut.from_orm_news(a) for a in articles]


@router.get("/{news_id}", response_model=NewsOut)
def get_news(news_id: int, db: Session = Depends(get_db)):
    """Get a single news article by ID. No auth required."""
    article = db.query(News).filter(News.id == news_id).first()
    if not article:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article non trouvé")
    return NewsOut.from_orm_news(article)


@router.put("/{news_id}", response_model=NewsOut)
def update_news(
    news_id: int,
    data: NewsUpdate,
    current_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Update a news article (admin only)."""
    article = db.query(News).filter(News.id == news_id).first()
    if not article:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article non trouvé")

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        db_key = FIELD_MAP.get(key, key)
        setattr(article, db_key, value)

    db.commit()
    db.refresh(article)
    return NewsOut.from_orm_news(article)


@router.delete("/{news_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_news(
    news_id: int,
    current_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Delete a news article (admin only)."""
    article = db.query(News).filter(News.id == news_id).first()
    if not article:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article non trouvé")
    db.delete(article)
    db.commit()
