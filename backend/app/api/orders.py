from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.crud import order as order_crud
from app.crud import store as store_crud
from app.db.session import get_db
from app.models.order import Order, OrderItem
from app.models.user import User
from app.schemas.order import OrderCreate, OrderItemOut, OrderOut, OrderStatusUpdate

router = APIRouter(prefix="/orders", tags=["orders"])


def _serialize_order(order: Order) -> OrderOut:
    items_out: list[OrderItemOut] = []
    for item in order.items:
        store_id = item.product.store_id if item.product else None
        items_out.append(
            OrderItemOut(
                id=item.id,
                product_id=item.product_id,
                store_id=store_id,
                name_snapshot=item.name_snapshot,
                price_snapshot=item.price_snapshot,
                qty=item.qty,
            )
        )
    return OrderOut(
        id=order.id,
        status=order.status,
        subtotal=order.subtotal,
        tax=order.tax,
        total=order.total,
        shipping_name=order.shipping_name,
        shipping_address=order.shipping_address,
        shipping_city=order.shipping_city,
        shipping_zip=order.shipping_zip,
        buyer_phone=order.buyer_phone,
        card_last4=order.card_last4,
        created_at=order.created_at,
        items=items_out,
        buyer_name=order.buyer.name if order.buyer else None,
        buyer_email=order.buyer.email if order.buyer else None,
    )


def _load_order(db: Session, order_id: int) -> Order | None:
    return (
        db.query(Order)
        .options(
            joinedload(Order.items).joinedload(OrderItem.product),
            joinedload(Order.buyer),
        )
        .filter(Order.id == order_id)
        .first()
    )


@router.post("/", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def place_order(
    data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> OrderOut:
    order = order_crud.create_order(db, data, buyer_id=current_user.id)
    loaded = _load_order(db, order.id)
    if not loaded:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Order could not be loaded")
    return _serialize_order(loaded)


@router.get("/me", response_model=list[OrderOut])
def my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[OrderOut]:
    orders = order_crud.get_orders_by_buyer(db, current_user.id)
    return [_serialize_order(o) for o in orders]


@router.get("/store/{store_id}", response_model=list[OrderOut])
def store_orders(
    store_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[OrderOut]:
    """Seller views all orders that contain products from their store."""
    store = store_crud.get_store_by_id(db, store_id)
    if not store:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Store not found")
    if store.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not the store owner")
    orders = order_crud.get_orders_by_store(db, store_id)
    return [_serialize_order(o) for o in orders]


def _seller_can_update_order(db: Session, order: Order, user_id: int) -> bool:
    my_store_ids = {s.id for s in store_crud.get_stores_by_owner(db, user_id)}
    item_store_ids = {item.product.store_id for item in order.items if item.product}
    return bool(my_store_ids.intersection(item_store_ids))


@router.patch("/{order_id}/status", response_model=OrderOut)
def update_order_status(
    order_id: int,
    data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> OrderOut:
    """Store owner updates fulfillment status, or buyer cancels order if still Processing."""
    order = _load_order(db, order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    
    if order.buyer_id == current_user.id:
        if data.status != "Cancelled":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Buyers can only cancel their order",
            )
        if order.status != "Processing":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Order cannot be cancelled after it has been shipped or delivered",
            )
    else:
        if not _seller_can_update_order(db, order, current_user.id):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update this order")
            
    order = order_crud.update_order_status(db, order, data.status)
    loaded = _load_order(db, order.id)
    return _serialize_order(loaded)


@router.get("/{order_id}", response_model=OrderOut)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> OrderOut:
    order = _load_order(db, order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    if order.buyer_id != current_user.id:
        # Allow store owners who have products in this order
        my_store_ids = {s.id for s in store_crud.get_stores_by_owner(db, current_user.id)}
        item_store_ids = {
            item.product.store_id for item in order.items if item.product
        }
        if not my_store_ids.intersection(item_store_ids):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your order")
    return _serialize_order(order)
