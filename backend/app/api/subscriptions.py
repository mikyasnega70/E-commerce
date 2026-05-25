import json

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import settings
from app.crud import subscription as sub_crud
from app.db.session import get_db
from app.models.user import User
from app.schemas.subscription import InitiateResponse, PlanInitiate, SubscriptionOut
from app.services.chapa_service import (
    generate_tx_ref,
    get_plan,
    initiate_payment,
    verify_payment,
    verify_webhook_signature,
)

router = APIRouter(prefix="/subscriptions", tags=["subscriptions"])


@router.get("/plans")
def list_plans() -> dict:
    """Public — return available plans and pricing."""
    from app.services.chapa_service import PLANS
    return {
        k: {
            "name": v["name"],
            "amount": float(v["amount"]),
            "currency": v["currency"],
            "description": v["description"],
            "duration_days": v["duration_days"],
        }
        for k, v in PLANS.items()
    }


@router.get("/me", response_model=SubscriptionOut)
def my_subscription(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubscriptionOut:
    sub = sub_crud.get_or_create_subscription(db, current_user.id)
    return sub


@router.post("/initiate", response_model=InitiateResponse)
async def initiate_subscription(
    body: PlanInitiate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> InitiateResponse:
    plan_info = get_plan(body.plan)
    sub = sub_crud.get_or_create_subscription(db, current_user.id)

    tx_ref = generate_tx_ref()
    sub_crud.create_pending_payment(
        db,
        subscription_id=sub.id,
        tx_ref=tx_ref,
        amount=plan_info["amount"],
        currency=plan_info["currency"],
        plan=body.plan,
    )

    callback_url = f"{settings.FRONTEND_URL}/subscription/callback?tx_ref={tx_ref}"
    return_url = f"{settings.FRONTEND_URL}/subscription/return?tx_ref={tx_ref}"

    checkout_url = await initiate_payment(
        tx_ref=tx_ref,
        amount=plan_info["amount"],
        currency=plan_info["currency"],
        email=current_user.email,
        first_name=current_user.name,
        plan_name=plan_info["name"],
        callback_url=callback_url,
        return_url=return_url,
    )

    return InitiateResponse(checkout_url=checkout_url, tx_ref=tx_ref)


@router.get("/verify/{tx_ref}", response_model=SubscriptionOut)
async def verify_subscription(
    tx_ref: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubscriptionOut:
    """Called after user returns from Chapa checkout to confirm payment."""
    payment = sub_crud.get_payment_by_tx_ref(db, tx_ref)
    if not payment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payment not found")
    if payment.subscription.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your payment")

    if payment.verified:
        return payment.subscription

    data = await verify_payment(tx_ref)
    chapa_status = data.get("status", "")
    chapa_ref = data.get("reference", "") or data.get("chapa_ref", "")

    if chapa_status == "success":
        plan_info = get_plan(payment.plan)
        sub = sub_crud.activate_subscription(
            db, payment, chapa_ref=chapa_ref, duration_days=plan_info["duration_days"]
        )
        return sub
    else:
        sub_crud.fail_payment(db, payment)
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=f"Payment not successful. Chapa status: {chapa_status}",
        )


@router.post("/webhook", status_code=status.HTTP_200_OK)
async def chapa_webhook(
    request: Request,
    db: Session = Depends(get_db),
    x_chapa_signature: str = Header(default=""),
) -> dict:
    """Chapa sends a POST here when a payment completes."""
    body_bytes = await request.body()

    if not verify_webhook_signature(body_bytes, x_chapa_signature):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid webhook signature")

    try:
        payload = json.loads(body_bytes)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid JSON payload")

    tx_ref = payload.get("tx_ref") or payload.get("trx_ref", "")
    chapa_status = payload.get("status", "")
    chapa_ref = payload.get("chapa_ref", "") or payload.get("reference", "")

    if not tx_ref:
        return {"received": True}

    payment = sub_crud.get_payment_by_tx_ref(db, tx_ref)
    if not payment or payment.verified:
        return {"received": True}

    if chapa_status == "success":
        plan_info = get_plan(payment.plan)
        sub_crud.activate_subscription(
            db, payment, chapa_ref=chapa_ref, duration_days=plan_info["duration_days"]
        )
    else:
        sub_crud.fail_payment(db, payment)

    return {"received": True}
