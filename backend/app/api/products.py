from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_active_subscription
from app.crud import product as product_crud
from app.crud import review as review_crud
from app.crud import store as store_crud
from app.db.session import get_db
from app.models.product import Product
from app.models.user import User
from app.schemas.product import ProductCreate, ProductOut, ProductUpdate

router = APIRouter(prefix="/products", tags=["products"])


def _enrich(product: Product, db: Session) -> ProductOut:
    return ProductOut(
        **{c.name: getattr(product, c.name) for c in product.__table__.columns},
        avg_rating=review_crud.get_avg_rating(db, product.id),
        review_count=review_crud.get_review_count(db, product.id),
    )


@router.get("/search", response_model=list[ProductOut])
def search_products(
    q: str = "",
    category: str | None = None,
    sort: str | None = None,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
) -> list[ProductOut]:
    products = product_crud.search_products(db, q=q, category=category, sort=sort, skip=skip, limit=limit)
    return [_enrich(p, db) for p in products]


@router.get("/store/{store_id}", response_model=list[ProductOut])
def list_products_for_store(store_id: int, db: Session = Depends(get_db)) -> list[ProductOut]:
    products = product_crud.get_products_by_store(db, store_id)
    return [_enrich(p, db) for p in products]


@router.post("/store/{store_id}", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    store_id: int,
    data: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_active_subscription),
) -> ProductOut:
    store = store_crud.get_store_by_id(db, store_id)
    if not store:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Store not found")
    if store.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not the store owner")
    product = product_crud.create_product(db, data, store_id=store_id)
    return _enrich(product, db)


@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)) -> ProductOut:
    product = product_crud.get_product_by_id(db, product_id)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return _enrich(product, db)


@router.put("/{product_id}", response_model=ProductOut)
def update_product(
    product_id: int,
    data: ProductUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_active_subscription),
) -> ProductOut:
    product = product_crud.get_product_by_id(db, product_id)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    store = store_crud.get_store_by_id(db, product.store_id)
    if not store or store.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not the store owner")
    product = product_crud.update_product(db, product, data)
    return _enrich(product, db)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_active_subscription),
) -> None:
    product = product_crud.get_product_by_id(db, product_id)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    store = store_crud.get_store_by_id(db, product.store_id)
    if not store or store.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not the store owner")
    product_crud.delete_product(db, product)
