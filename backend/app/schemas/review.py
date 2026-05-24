from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field


class ReviewCreate(BaseModel):
    rating: Annotated[int, Field(ge=1, le=5)]
    title: str | None = None
    body: str


class ReviewOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    author_id: int
    rating: int
    title: str | None
    body: str
    created_at: datetime
    author_name: str
