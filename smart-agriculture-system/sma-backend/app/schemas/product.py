"""Product schemas."""
from typing import Optional
from pydantic import BaseModel

from .user import UserOut


class ProductCreate(BaseModel):
    title: str
    description: Optional[str] = None
    price: float
    quantity: Optional[int] = None
    category: Optional[str] = None
    unit: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = "active"


class ProductUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    quantity: Optional[int] = None
    category: Optional[str] = None
    unit: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = None


class ProductOut(BaseModel):
    id: int
    title: Optional[str] = None
    price: Optional[float] = None
    quantity: Optional[int] = None
    description: Optional[str] = None
    category: Optional[str] = None
    unit: Optional[str] = None
    location: Optional[str] = None
    image_path: Optional[str] = None
    status: Optional[str] = None
    seller_id: Optional[int] = None
    seller: Optional[UserOut] = None

    class Config:
        from_attributes = True

    @classmethod
    def from_orm_product(cls, product):
        seller = None
        if product.seller:
            seller = UserOut.from_orm_user(product.seller)
        return cls(
            id=product.id,
            title=product.nom,
            price=product.prix,
            quantity=product.quantite,
            description=product.description,
            category=product.category,
            unit=product.unit,
            location=product.location,
            image_path=product.image_path,
            status=product.Status,
            seller_id=product.UserId,
            seller=seller,
        )
