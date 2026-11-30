################################################
# Author                : DINESHKUMAR A
# Created Date          : 30th NOV, 2026
# Last Date Modified    : 30th NOV, 2026
# Description           : Create participant management tables
################################################

"""create participant management tables

Revision ID: 02
Revises: 01
Create Date: 2026-11-30

"""

from alembic import op
import sqlalchemy as sa

from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.

revision = "02"

down_revision = "01"

branch_labels = None

depends_on = None


def upgrade():

    # =====================================================
    # CREATE FAMILIES TABLE
    # =====================================================

    op.create_table(
        "families",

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
    # CREATE FAMILY_MEMBERS TABLE
    # =====================================================

    op.create_table(
        "family_members",

        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True
        ),

        sa.Column(
            "family_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "families.id",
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
            "age",
            sa.Integer(),
            nullable=True
        ),

        sa.Column(
            "phone",
            sa.String(length=30),
            nullable=True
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
    # CREATE FRIENDS TABLE
    # =====================================================

    op.create_table(
        "friends",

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
            "age",
            sa.Integer(),
            nullable=True
        ),

        sa.Column(
            "phone",
            sa.String(length=30),
            nullable=True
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
    # CREATE TRIP_FAMILIES TABLE
    # =====================================================

    op.create_table(
        "trip_families",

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
            "family_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "families.id",
                ondelete="CASCADE"
            ),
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
        ),

        sa.UniqueConstraint(
            "trip_id",
            "family_id",
            name="uq_trip_family"
        )
    )

    # =====================================================
    # CREATE TRIP_FAMILY_MEMBERS TABLE
    # =====================================================

    op.create_table(
        "trip_family_members",

        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True
        ),

        sa.Column(
            "trip_family_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "trip_families.id",
                ondelete="CASCADE"
            ),
            nullable=False
        ),

        sa.Column(
            "member_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "family_members.id",
                ondelete="CASCADE"
            ),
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
        ),

        sa.UniqueConstraint(
            "trip_family_id",
            "member_id",
            name="uq_trip_family_member"
        )
    )

    # =====================================================
    # CREATE TRIP_FRIENDS TABLE
    # =====================================================

    op.create_table(
        "trip_friends",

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
            "friend_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "friends.id",
                ondelete="CASCADE"
            ),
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
        ),

        sa.UniqueConstraint(
            "trip_id",
            "friend_id",
            name="uq_trip_friend"
        )
    )


def downgrade():

    op.drop_table("trip_friends")

    op.drop_table("trip_family_members")

    op.drop_table("trip_families")

    op.drop_table("friends")

    op.drop_table("family_members")

    op.drop_table("families")
