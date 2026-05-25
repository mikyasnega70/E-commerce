from datetime import datetime
from decimal import Decimal

from typing import Literal

from pydantic import BaseModel, ConfigDict

OrderStatus = Literal["Processing", "Shipped", "Delivered", "Cancelled"]


class OrderItemIn(BaseModel):
    product_id: int
    qty: int


class OrderCreate(BaseModel):
    items: list[OrderItemIn]
    shipping_name: str
    shipping_address: str
    shipping_city: str
    shipping_zip: str
    buyer_phone: str | None = None
    card_last4: str


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    store_id: int | None = None
    name_snapshot: str
    price_snapshot: Decimal
    qty: int


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: str
    subtotal: Decimal
    tax: Decimal
    total: Decimal
    shipping_name: str
    shipping_address: str
    shipping_city: str
    shipping_zip: str
    buyer_phone: str | None = None
    card_last4: str
    created_at: datetime
    items: list[OrderItemOut] = []
    buyer_name: str | None = None
    buyer_email: str | None = None
