"""
Chapa payment service.
Docs: https://developer.chapa.co/docs
"""
import hashlib
import hmac
import uuid
from decimal import Decimal

import httpx
from fastapi import HTTPException, status

from app.core.config import settings

CHAPA_BASE = "https://api.chapa.co/v1"

# Plan definitions — amount in ETB
PLANS: dict[str, dict] = {
    "basic": {
        "name": "Basic Plan",
        "amount": Decimal("299.00"),
        "currency": "ETB",
        "description": "1 store, up to 50 products",
        "duration_days": 30,
    },
    "pro": {
        "name": "Pro Plan",
        "amount": Decimal("699.00"),
        "currency": "ETB",
        "description": "3 stores, unlimited products, analytics",
        "duration_days": 30,
    },
    "enterprise": {
        "name": "Enterprise Plan",
        "amount": Decimal("1499.00"),
        "currency": "ETB",
        "description": "Unlimited stores, priority support, custom domain",
        "duration_days": 30,
    },
}


def get_plan(plan: str) -> dict:
    if plan not in PLANS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid plan '{plan}'. Choose from: {', '.join(PLANS)}",
        )
    return PLANS[plan]


def generate_tx_ref() -> str:
    return f"shophub-{uuid.uuid4().hex[:16]}"


async def initiate_payment(
    tx_ref: str,
    amount: Decimal,
    currency: str,
    email: str,
    first_name: str,
    plan_name: str,
    callback_url: str,
    return_url: str,
) -> str:
    """Call Chapa initialize API. Returns the checkout_url."""
    if not settings.CHAPA_SECRET_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Payment service is not configured. Set CHAPA_SECRET_KEY in .env",
        )

    payload = {
        "amount": str(amount),
        "currency": currency,
        "email": email,
        "first_name": first_name.split()[0],
        "last_name": first_name.split()[-1] if len(first_name.split()) > 1 else ".",
        "tx_ref": tx_ref,
        "callback_url": callback_url,
        "return_url": return_url,
        "customization[title]": "ShopHub Subscription",
        "customization[description]": plan_name,
    }

    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.post(
            f"{CHAPA_BASE}/transaction/initialize",
            json=payload,
            headers={"Authorization": f"Bearer {settings.CHAPA_SECRET_KEY}"},
        )

    if resp.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Chapa error: {resp.text}",
        )

    data = resp.json()
    if data.get("status") != "success":
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=data.get("message", "Payment initiation failed"),
        )

    return data["data"]["checkout_url"]


async def verify_payment(tx_ref: str) -> dict:
    """Verify a transaction by tx_ref. Returns Chapa response data dict."""
    if not settings.CHAPA_SECRET_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Payment service is not configured",
        )

    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.get(
            f"{CHAPA_BASE}/transaction/verify/{tx_ref}",
            headers={"Authorization": f"Bearer {settings.CHAPA_SECRET_KEY}"},
        )

    if resp.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Chapa verify error: {resp.text}",
        )

    return resp.json().get("data", {})


def verify_webhook_signature(payload_bytes: bytes, signature: str) -> bool:
    """Verify Chapa webhook HMAC-SHA256 signature."""
    if not settings.CHAPA_WEBHOOK_SECRET:
        return True  # skip verification if not configured (dev mode)
    expected = hmac.new(
        settings.CHAPA_WEBHOOK_SECRET.encode(),
        payload_bytes,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)
