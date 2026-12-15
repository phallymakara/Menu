"""add service_charge_amount column to dining_areas

Revision ID: o3c4d5e6f7a8
Revises: n2b3c4d5e6f7
Create Date: 2026-12-15 21:58:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "o3c4d5e6f7a8"
down_revision: str | Sequence[str] | None = "n2b3c4d5e6f7"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Add nullable service_charge_amount column to dining_areas."""
    bind = op.get_bind()
    insp = sa.inspect(bind)
    cols = {c["name"] for c in insp.get_columns("dining_areas")}
    if "service_charge_amount" not in cols:
        op.add_column(
            "dining_areas",
            sa.Column("service_charge_amount", sa.Numeric(10, 2), nullable=True),
        )


def downgrade() -> None:
    """Remove service_charge_amount column from dining_areas."""
    bind = op.get_bind()
    insp = sa.inspect(bind)
    cols = {c["name"] for c in insp.get_columns("dining_areas")}
    if "service_charge_amount" in cols:
        op.drop_column("dining_areas", "service_charge_amount")
