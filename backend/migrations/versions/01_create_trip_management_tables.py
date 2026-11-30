################################################
# Author                : DINESHKUMAR A
# Created Date          : 27th NOV, 2026
# Last Date Modified    : 27th NOV, 2026
# Description           : Create trips and destinations tables
################################################

"""create trip management tables

Revision ID: 01
Revises:
Create Date: 2026-11-27

"""

from alembic import op
import sqlalchemy as sa

from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.

revision = "01"

down_revision = None

branch_labels = None

depends_on = None


def upgrade():

    # =====================================================
    # CREATE TRIPS TABLE
    # =====================================================

    op.create_table(
        "trips",

        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True
        ),

        sa.Column(
            "name",
            sa.String(length=200),
            nullable=False
        ),

        sa.Column(
            "trip_type",
            sa.String(length=20),
            nullable=False
        ),

        sa.Column(
            "starting_location",
            sa.String(length=200),
            nullable=False
        ),

        sa.Column(
            "start_date",
            sa.Date(),
            nullable=False
        ),

        sa.Column(
            "end_date",
            sa.Date(),
            nullable=False
        ),

        sa.Column(
            "estimated_budget",
            sa.Numeric(precision=12, scale=2),
            nullable=True
        ),

        sa.Column(
            "description",
            sa.Text(),
            nullable=True
        ),

        sa.Column(
            "is_archived",
            sa.Boolean(),
            server_default=sa.text("false"),
            nullable=False
        ),

        sa.Column(
            "created_at",
            sa.DateTime(),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False
        ),

        sa.Column(
            "updated_at",
            sa.DateTime(),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False
        )
    )

    # =====================================================
    # CREATE DESTINATIONS TABLE
    # =====================================================

    op.create_table(
        "destinations",

        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True
        ),

        sa.Column(
            "trip_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "trips.id",
                ondelete="CASCADE"
            ),
            nullable=False
        ),

        sa.Column(
            "name",
            sa.String(length=200),
            nullable=False
        ),

        sa.Column(
            "location",
            sa.String(length=200),
            nullable=False
        ),

        sa.Column(
            "description",
            sa.Text(),
            nullable=True
        ),

        sa.Column(
            "display_order",
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            "created_at",
            sa.DateTime(),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False
        ),

        sa.Column(
            "updated_at",
            sa.DateTime(),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False
        )
    )


def downgrade():

    op.drop_table("destinations")

    op.drop_table("trips")
