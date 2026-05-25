from datetime import datetime

from sqlalchemy import DateTime, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str] = mapped_column(String, unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    stores: Mapped[list["Store"]] = relationship("Store", back_populates="owner")  # noqa: F821
    orders: Mapped[list["Order"]] = relationship("Order", back_populates="buyer")  # noqa: F821
    reviews: Mapped[list["Review"]] = relationship("Review", back_populates="author")  # noqa: F821
    subscription: Mapped["Subscription | None"] = relationship("Subscription", back_populates="user", uselist=False)  # noqa: F821
