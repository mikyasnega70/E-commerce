from sqlalchemy.orm import Session

from app.models.store import Store
from app.schemas.store import StoreCreate, StoreUpdate


def create_store(db: Session, data: StoreCreate, owner_id: int) -> Store:
    store = Store(**data.model_dump(), owner_id=owner_id)
    db.add(store)
    db.commit()
    db.refresh(store)
    return store


def get_stores(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    category: str | None = None,
    search: str | None = None,
) -> list[Store]:
    query = db.query(Store)
    if category:
        query = query.filter(Store.category == category)
    if search:
        query = query.filter(Store.name.ilike(f"%{search}%"))
    return query.offset(skip).limit(limit).all()


def get_store_by_id(db: Session, store_id: int) -> Store | None:
    return db.query(Store).filter(Store.id == store_id).first()


def get_stores_by_owner(db: Session, owner_id: int) -> list[Store]:
    return db.query(Store).filter(Store.owner_id == owner_id).all()


def update_store(db: Session, store: Store, data: StoreUpdate) -> Store:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(store, field, value)
    db.commit()
    db.refresh(store)
    return store


def delete_store(db: Session, store: Store) -> None:
    db.delete(store)
    db.commit()
