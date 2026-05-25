from datetime import datetime, timedelta, timezone
from decimal import Decimal

from sqlalchemy.orm import Session

from app.models.subscription import Subscription, SubscriptionPayment


def get_subscription(db: Session, user_id: int) -> Subscription | None:
    return db.query(Subscription).filter(Subscription.user_id == user_id).first()


def get_or_create_subscription(db: Session, user_id: int) -> Subscription:
    sub = get_subscription(db, user_id)
    if not sub:
        sub = Subscription(user_id=user_id, plan="basic", status="inactive")
        db.add(sub)
        db.commit()
        db.refresh(sub)
    return sub


def create_pending_payment(
    db: Session,
    subscription_id: int,
    tx_ref: str,
    amount: Decimal,
    currency: str,
    plan: str,
) -> SubscriptionPayment:
    payment = SubscriptionPayment(
        subscription_id=subscription_id,
        tx_ref=tx_ref,
        amount=amount,
        currency=currency,
        plan=plan,
        status="pending",
    )
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return payment


def get_payment_by_tx_ref(db: Session, tx_ref: str) -> SubscriptionPayment | None:
    return db.query(SubscriptionPayment).filter(SubscriptionPayment.tx_ref == tx_ref).first()


def activate_subscription(
    db: Session,
    payment: SubscriptionPayment,
    chapa_ref: str,
    duration_days: int,
) -> Subscription:
    """Mark payment as success and activate/extend the subscription."""
    payment.status = "success"
    payment.verified = True
    payment.chapa_ref = chapa_ref

    sub = payment.subscription
    now = datetime.now(timezone.utc)
    # Extend from now or from current expiry if still active
    base = sub.expires_at if sub.expires_at and sub.expires_at > now else now
    sub.expires_at = base + timedelta(days=duration_days)
    sub.plan = payment.plan
    sub.status = "active"

    db.commit()
    db.refresh(sub)
    return sub


def fail_payment(db: Session, payment: SubscriptionPayment) -> None:
    payment.status = "failed"
    db.commit()


def expire_subscriptions(db: Session) -> int:
    """Mark subscriptions past their expiry as expired. Returns count updated."""
    now = datetime.now(timezone.utc)
    result = (
        db.query(Subscription)
        .filter(Subscription.status == "active", Subscription.expires_at < now)
        .all()
    )
    for sub in result:
        sub.status = "expired"
    db.commit()
    return len(result)
