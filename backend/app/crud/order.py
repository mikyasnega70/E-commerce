from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.models.order import Order, OrderItem
from app.models.product import Product
from app.schemas.order import OrderCreate

TAX_RATE = Decimal("0.08")
ALLOWED_ORDER_STATUSES = frozenset({"Processing", "Shipped", "Delivered", "Cancelled"})


def create_order(db: Session, data: OrderCreate, buyer_id: int) -> Order:
    subtotal = Decimal("0")
    resolved_items: list[tuple[Product, int]] = []

    for item in data.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product {item.product_id} not found",
            )
        if product.store.owner_id == buyer_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot buy from your own store",
            )
        if product.stock < item.qty:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for product '{product.name}'",
            )
        subtotal += product.price * item.qty
        resolved_items.append((product, item.qty))

    tax = (subtotal * TAX_RATE).quantize(Decimal("0.01"))
    total = subtotal + tax

    order = Order(
        buyer_id=buyer_id,
        subtotal=subtotal,
        tax=tax,
        total=total,
        shipping_name=data.shipping_name,
        shipping_address=data.shipping_address,
        shipping_city=data.shipping_city,
        shipping_zip=data.shipping_zip,
        buyer_phone=data.buyer_phone,
        card_last4=data.card_last4,
    )
    db.add(order)
    db.flush()

    for product, qty in resolved_items:
        order_item = OrderItem(
            order_id=order.id,
            product_id=product.id,
            name_snapshot=product.name,
            price_snapshot=product.price,
            qty=qty,
        )
        db.add(order_item)
        product.stock -= qty

    db.commit()
    db.refresh(order)
    return order


def get_orders_by_buyer(db: Session, buyer_id: int) -> list[Order]:
    return (
        db.query(Order)
        .options(
            joinedload(Order.items).joinedload(OrderItem.product),
            joinedload(Order.buyer),
        )
        .filter(Order.buyer_id == buyer_id)
        .order_by(Order.created_at.desc())
        .all()
    )


def get_order_by_id(db: Session, order_id: int) -> Order | None:
    return db.query(Order).filter(Order.id == order_id).first()


def update_order_status(db: Session, order: Order, new_status: str) -> Order:
    if new_status not in ALLOWED_ORDER_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status. Allowed: {', '.join(sorted(ALLOWED_ORDER_STATUSES))}",
        )
    if new_status == "Cancelled" and order.status != "Cancelled":
        for item in order.items:
            if item.product:
                item.product.stock += item.qty
    order.status = new_status
    db.commit()
    db.refresh(order)
    return order


def get_orders_by_store(db: Session, store_id: int) -> list[Order]:
    """Return all orders that contain at least one product from the given store."""
    return (
        db.query(Order)
        .options(
            joinedload(Order.items).joinedload(OrderItem.product),
            joinedload(Order.buyer),
        )
        .join(OrderItem, OrderItem.order_id == Order.id)
        .join(Product, Product.id == OrderItem.product_id)
        .filter(Product.store_id == store_id)
        .distinct()
        .order_by(Order.created_at.desc())
        .all()
    )
