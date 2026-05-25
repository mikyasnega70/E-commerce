"""add_buyer_phone_to_orders

Revision ID: a3f1b2c4d5e6
Revises: 22c6ee1118e8
Create Date: 2026-05-25 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'a3f1b2c4d5e6'
down_revision: Union[str, None] = '22c6ee1118e8'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('orders', sa.Column('buyer_phone', sa.String(), nullable=True))


def downgrade() -> None:
    op.drop_column('orders', 'buyer_phone')
