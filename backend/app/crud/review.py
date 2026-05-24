from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.review import Review
from app.schemas.review import ReviewCreate


def create_review(db: Session, data: ReviewCreate, product_id: int, author_id: int) -> Review:
    review = Review(**data.model_dump(), product_id=product_id, author_id=author_id)
    db.add(review)
    db.commit()
    db.refresh(review)
    return review


def get_reviews_by_product(db: Session, product_id: int) -> list[Review]:
    return db.query(Review).filter(Review.product_id == product_id).order_by(Review.created_at.desc()).all()


def get_review_by_user_and_product(db: Session, user_id: int, product_id: int) -> Review | None:
    return db.query(Review).filter(Review.author_id == user_id, Review.product_id == product_id).first()


def get_avg_rating(db: Session, product_id: int) -> float:
    result = db.query(func.avg(Review.rating)).filter(Review.product_id == product_id).scalar()
    return round(float(result), 2) if result is not None else 0.0


def get_review_count(db: Session, product_id: int) -> int:
    return db.query(func.count(Review.id)).filter(Review.product_id == product_id).scalar() or 0
