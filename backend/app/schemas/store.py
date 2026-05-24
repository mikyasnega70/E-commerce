from datetime import datetime
from typing import TYPE_CHECKING

from pydantic import BaseModel, ConfigDict

if TYPE_CHECKING:
    from app.schemas.product import ProductOut


class StoreCreate(BaseModel):
    name: str
    description: str | None = None
    category: str | None = None
    banner_url: str | None = None


class StoreUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    category: str | None = None
    banner_url: str | None = None


class StoreOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str | None
    category: str | None
    banner_url: str | None
    owner_id: int
    created_at: datetime
    products: list["ProductOut"] = []


from app.schemas.product import ProductOut  # noqa: E402

StoreOut.model_rebuild()
