from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.crud import product as product_crud
from app.crud import review as review_crud
from app.db.session import get_db
from app.models.user import User
from app.schemas.review import ReviewCreate, ReviewOut

router = APIRouter(prefix="/reviews", tags=["reviews"])


def _to_review_out(review, db: Session) -> ReviewOut:
    return ReviewOut(
        id=review.id,
        product_id=review.product_id,
        author_id=review.author_id,
        rating=review.rating,
        title=review.title,
        body=review.body,
        created_at=review.created_at,
        author_name=review.author.name,
    )


@router.get("/product/{product_id}", response_model=list[ReviewOut])
def get_reviews(product_id: int, db: Session = Depends(get_db)) -> list[ReviewOut]:
    reviews = review_crud.get_reviews_by_product(db, product_id)
    return [_to_review_out(r, db) for r in reviews]


@router.post("/product/{product_id}", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def add_review(
    product_id: int,
    data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ReviewOut:
    product = product_crud.get_product_by_id(db, product_id)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    existing = review_crud.get_review_by_user_and_product(db, current_user.id, product_id)
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You have already reviewed this product")
    review = review_crud.create_review(db, data, product_id=product_id, author_id=current_user.id)
    return _to_review_out(review, db)
