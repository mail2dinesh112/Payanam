################################################
# Author                : DINESHKUMAR A
# Created Date          : 30th NOV, 2026
# Last Date Modified    : 30th NOV, 2026
# Description           : Add coordinates to destinations for route calculation
################################################

"""add destination coordinates

Revision ID: 05
Revises: 04
Create Date: 2026-11-30

"""

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.

revision = "05"

down_revision = "04"

branch_labels = None

depends_on = None


def upgrade():

    op.add_column(
        "destinations",

        sa.Column(
            "latitude",
            sa.Numeric(precision=10, scale=7),
            nullable=True
        )
    )

    op.add_column(
        "destinations",

        sa.Column(
            "longitude",
            sa.Numeric(precision=10, scale=7),
            nullable=True
        )
    )


def downgrade():

    op.drop_column("destinations", "longitude")

    op.drop_column("destinations", "latitude")
