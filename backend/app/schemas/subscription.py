from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class PlanInitiate(BaseModel):
    plan: str  # basic | pro | enterprise


class SubscriptionPaymentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tx_ref: str
    amount: Decimal
    currency: str
    plan: str
    status: str
    created_at: datetime


class SubscriptionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    plan: str
    status: str
    expires_at: datetime | None
    created_at: datetime
    payments: list[SubscriptionPaymentOut] = []


class InitiateResponse(BaseModel):
    checkout_url: str
    tx_ref: str


class WebhookPayload(BaseModel):
    trx_ref: str | None = None
    tx_ref: str | None = None
    status: str | None = None
    chapa_ref: str | None = None
