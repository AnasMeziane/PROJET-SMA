"""Admin router — user management, product moderation, dashboard stats."""
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from ..core.database import get_db
from ..core.dependencies import get_current_admin
from ..models.user import User
from ..models.product import Product
from ..models.prediction import Prediction
from ..models.disease_detection import DiseaseDetection
from ..models.news import News
from ..schemas.user import UserOut

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/dashboard")
def admin_dashboard(
    current_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Get overview statistics for the admin dashboard."""
    total_users = db.query(func.count(User.id)).scalar()
    total_farmers = db.query(func.count(User.id)).filter(User.Role == "farmer").scalar()
    total_buyers = db.query(func.count(User.id)).filter(User.Role == "buyer").scalar()
    total_products = db.query(func.count(Product.id)).scalar()
    active_products = db.query(func.count(Product.id)).filter(Product.Status == "active").scalar()
    total_predictions = db.query(func.count(Prediction.id)).scalar()
    total_detections = db.query(func.count(DiseaseDetection.id)).scalar()
    total_news = db.query(func.count(News.id)).scalar()

    return {
        "total_users": total_users,
        "total_farmers": total_farmers,
        "total_buyers": total_buyers,
        "total_products": total_products,
        "active_products": active_products,
        "total_predictions": total_predictions,
        "total_detections": total_detections,
        "total_news": total_news,
    }


@router.get("/users", response_model=List[UserOut])
def list_users(
    role: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """List all users (admin only)."""
    query = db.query(User)

    if role:
        query = query.filter(User.Role == role)
    if search:
        query = query.filter(
            (User.Nom.ilike(f"%{search}%")) | (User.Email.ilike(f"%{search}%"))
        )

    users = query.order_by(User.id.desc()).offset(skip).limit(limit).all()
    return [UserOut.from_orm_user(u) for u in users]


@router.get("/users/{user_id}", response_model=UserOut)
def get_user(
    user_id: int,
    current_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Get a specific user by ID (admin only)."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Utilisateur non trouvé")
    return UserOut.from_orm_user(user)


@router.put("/users/{user_id}/role")
def update_user_role(
    user_id: int,
    role: str = Query(...),
    current_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Change a user's role (admin only)."""
    if role not in ("farmer", "buyer", "admin"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Rôle invalide")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Utilisateur non trouvé")

    user.Role = role
    db.commit()
    db.refresh(user)
    return {"message": f"Rôle de {user.Nom} mis à jour en {role}"}


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    current_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Delete a user (admin only)."""
    if user_id == current_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Vous ne pouvez pas supprimer votre propre compte")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Utilisateur non trouvé")

    db.delete(user)
    db.commit()


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_product(
    product_id: int,
    current_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Delete any product (admin moderation)."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Produit non trouvé")

    db.delete(product)
    db.commit()
