"""add pay_first column to branches

Revision ID: 8b9c0d1e2f3a
Revises: 7a8b9c0d1e2f
Create Date: 2026-12-15 15:40:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "n2b3c4d5e6f7"
down_revision: str | Sequence[str] | None = "m1a2b3c4d5e6"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Add nullable pay_first boolean override to branches."""
    bind = op.get_bind()
    insp = sa.inspect(bind)
    cols = {c["name"] for c in insp.get_columns("branches")}
    if "pay_first" not in cols:
        op.add_column(
            "branches",
            sa.Column("pay_first", sa.Boolean(), nullable=True),
        )


def downgrade() -> None:
    """Remove pay_first column from branches."""
    bind = op.get_bind()
    insp = sa.inspect(bind)
    cols = {c["name"] for c in insp.get_columns("branches")}
    if "pay_first" in cols:
        op.drop_column("branches", "pay_first")
