"""Marketplace (Products) router."""
import shutil
import uuid
from pathlib import Path
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, status
from sqlalchemy.orm import Session, joinedload

from ..core.database import get_db
from ..core.dependencies import get_current_user
from ..models.user import User
from ..models.product import Product
from ..schemas.product import ProductCreate, ProductUpdate, ProductOut

router = APIRouter(prefix="/products", tags=["Marketplace"])

UPLOAD_DIR = Path(__file__).resolve().parent.parent.parent / "uploads" / "products"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

FIELD_MAP = {"title": "nom", "price": "prix", "quantity": "quantite", "status": "Status"}


@router.post("/", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    data: ProductCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new product listing (farmers only)."""
    if current_user.Role not in ("farmer", "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Seuls les agriculteurs peuvent publier des produits",
        )

    product = Product(
        UserId=current_user.id,
        nom=data.title,
        description=data.description,
        prix=data.price,
        quantite=data.quantity,
        category=data.category,
        unit=data.unit,
        location=data.location,
        Status=data.status or "active",
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return ProductOut.from_orm_product(product)


@router.get("/", response_model=List[ProductOut])
def list_products(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """List all active products with optional filters. No auth required."""
    query = db.query(Product).options(joinedload(Product.seller)).filter(Product.Status == "active")

    if search:
        query = query.filter(Product.nom.ilike(f"%{search}%"))
    if category:
        query = query.filter(Product.category == category)
    if min_price is not None:
        query = query.filter(Product.prix >= min_price)
    if max_price is not None:
        query = query.filter(Product.prix <= max_price)

    products = query.order_by(Product.id.desc()).offset(skip).limit(limit).all()
    return [ProductOut.from_orm_product(p) for p in products]


@router.get("/my", response_model=List[ProductOut])
def get_my_products(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all products for the current seller."""
    products = (
        db.query(Product)
        .filter(Product.UserId == current_user.id)
        .order_by(Product.id.desc())
        .all()
    )
    return [ProductOut.from_orm_product(p) for p in products]


@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    """Get a single product by ID. No auth required."""
    product = (
        db.query(Product)
        .options(joinedload(Product.seller))
        .filter(Product.id == product_id)
        .first()
    )
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Produit non trouvé")
    return ProductOut.from_orm_product(product)


@router.put("/{product_id}", response_model=ProductOut)
def update_product(
    product_id: int,
    data: ProductUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update a product (owner only)."""
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.UserId == current_user.id,
    ).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Produit non trouvé")

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        db_key = FIELD_MAP.get(key, key)
        setattr(product, db_key, value)

    db.commit()
    db.refresh(product)
    return ProductOut.from_orm_product(product)


@router.post("/{product_id}/image", response_model=ProductOut)
def upload_product_image(
    product_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Upload an image for a product (owner only)."""
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.UserId == current_user.id,
    ).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Produit non trouvé")

    ext = Path(file.filename).suffix.lower()
    if ext not in (".jpg", ".jpeg", ".png", ".gif", ".webp"):
        raise HTTPException(status_code=400, detail="Format d'image non supporté")

    filename = f"{uuid.uuid4().hex}{ext}"
    filepath = UPLOAD_DIR / filename
    with open(filepath, "wb") as f:
        shutil.copyfileobj(file.file, f)

    product.image_path = f"uploads/products/{filename}"
    db.commit()
    db.refresh(product)
    return ProductOut.from_orm_product(product)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a product (owner or admin)."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Produit non trouvé")

    if product.UserId != current_user.id and current_user.Role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Accès refusé")

    db.delete(product)
    db.commit()
