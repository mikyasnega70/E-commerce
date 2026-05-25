from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_active_subscription
from app.crud import product as product_crud
from app.crud import review as review_crud
from app.crud import store as store_crud
from app.db.session import get_db
from app.models.user import User
from app.schemas.product import ProductOut
from app.schemas.store import StoreCreate, StoreOut, StoreUpdate

router = APIRouter(prefix="/stores", tags=["stores"])


def _enrich_product(product, db: Session) -> ProductOut:
    return ProductOut(
        **{c.name: getattr(product, c.name) for c in product.__table__.columns},
        avg_rating=review_crud.get_avg_rating(db, product.id),
        review_count=review_crud.get_review_count(db, product.id),
    )


def _build_store_out(store, db: Session) -> StoreOut:
    products = [_enrich_product(p, db) for p in store.products]
    return StoreOut(
        id=store.id,
        name=store.name,
        description=store.description,
        category=store.category,
        banner_url=store.banner_url,
        owner_id=store.owner_id,
        created_at=store.created_at,
        products=products,
    )


@router.get("/my/stores", response_model=list[StoreOut])
def my_stores(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[StoreOut]:
    stores = store_crud.get_stores_by_owner(db, current_user.id)
    return [_build_store_out(s, db) for s in stores]


@router.get("/", response_model=list[StoreOut])
def list_stores(
    category: str | None = None,
    search: str | None = None,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
) -> list[StoreOut]:
    stores = store_crud.get_stores(db, skip=skip, limit=limit, category=category, search=search)
    return [_build_store_out(s, db) for s in stores]


@router.post("/", response_model=StoreOut, status_code=status.HTTP_201_CREATED)
def create_store(
    data: StoreCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_active_subscription),
) -> StoreOut:
    store = store_crud.create_store(db, data, owner_id=current_user.id)
    return _build_store_out(store, db)


@router.get("/{store_id}", response_model=StoreOut)
def get_store(store_id: int, db: Session = Depends(get_db)) -> StoreOut:
    store = store_crud.get_store_by_id(db, store_id)
    if not store:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Store not found")
    return _build_store_out(store, db)


@router.put("/{store_id}", response_model=StoreOut)
def update_store(
    store_id: int,
    data: StoreUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_active_subscription),
) -> StoreOut:
    store = store_crud.get_store_by_id(db, store_id)
    if not store:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Store not found")
    if store.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not the store owner")
    store = store_crud.update_store(db, store, data)
    return _build_store_out(store, db)


@router.delete("/{store_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_store(
    store_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_active_subscription),
) -> None:
    store = store_crud.get_store_by_id(db, store_id)
    if not store:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Store not found")
    if store.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not the store owner")
    store_crud.delete_store(db, store)
