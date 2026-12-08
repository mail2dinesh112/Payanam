################################################
# Author                : DINESHKUMAR A
# Created Date          : 30th NOV, 2026
# Last Date Modified    : 30th NOV, 2026
# Description           : Create itinerary tables and extend destinations
################################################

"""create itinerary tables and extend destinations

Revision ID: 04
Revises: 03
Create Date: 2026-11-30

"""

from alembic import op
import sqlalchemy as sa

from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.

revision = "04"

down_revision = "03"

branch_labels = None

depends_on = None


def upgrade():

    # =====================================================
    # EXTEND DESTINATIONS
    # =====================================================

    op.alter_column(
        "destinations",

        "location",

        existing_type=sa.String(length=200),

        nullable=True
    )

    op.add_column(
        "destinations",

        sa.Column(
            "maps_link",
            sa.String(length=500),
            nullable=True
        )
    )

    # =====================================================
    # CREATE SIGHTSEEING_PLACES TABLE
    # =====================================================

    op.create_table(
        "sightseeing_places",

        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True
        ),

        sa.Column(
            "destination_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "destinations.id",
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
            nullable=True
        ),

        sa.Column(
            "maps_link",
            sa.String(length=500),
            nullable=True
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

    op.drop_table("sightseeing_places")

    op.drop_column("destinations", "maps_link")

    op.alter_column(
        "destinations",

        "location",

        existing_type=sa.String(length=200),

        nullable=False
    )
