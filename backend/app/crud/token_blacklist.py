from sqlalchemy.orm import Session

from app.models.token_blacklist import TokenBlacklist


def blacklist_token(db: Session, jti: str) -> None:
    db.add(TokenBlacklist(jti=jti))
    db.commit()


def is_blacklisted(db: Session, jti: str) -> bool:
    return db.query(TokenBlacklist).filter(TokenBlacklist.jti == jti).first() is not None
