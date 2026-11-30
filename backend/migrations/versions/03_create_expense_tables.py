################################################
# Author                : DINESHKUMAR A
# Created Date          : 30th NOV, 2026
# Last Date Modified    : 30th NOV, 2026
# Description           : Create expense management tables
################################################

"""create expense management tables

Revision ID: 03
Revises: 02
Create Date: 2026-11-30

"""

from alembic import op
import sqlalchemy as sa

from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.

revision = "03"

down_revision = "02"

branch_labels = None

depends_on = None


def upgrade():

    # =====================================================
    # CREATE EXPENSES TABLE
    # =====================================================

    op.create_table(
        "expenses",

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
            "amount",
            sa.Numeric(precision=12, scale=2),
            nullable=False
        ),

        sa.Column(
            "expense_date",
            sa.Date(),
            nullable=False
        ),

        sa.Column(
            "category",
            sa.String(length=20),
            nullable=False
        ),

        sa.Column(
            "paid_by_member_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "family_members.id",
                ondelete="CASCADE"
            ),
            nullable=True
        ),

        sa.Column(
            "paid_by_friend_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "friends.id",
                ondelete="CASCADE"
            ),
            nullable=True
        ),

        sa.Column(
            "owner_member_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "family_members.id",
                ondelete="CASCADE"
            ),
            nullable=True
        ),

        sa.Column(
            "owner_friend_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "friends.id",
                ondelete="CASCADE"
            ),
            nullable=True
        ),

        sa.Column(
            "owner_family_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "families.id",
                ondelete="CASCADE"
            ),
            nullable=True
        ),

        sa.Column(
            "split_method",
            sa.String(length=20),
            nullable=True
        ),

        sa.Column(
            "notes",
            sa.Text(),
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
    # CREATE EXPENSE_SHARES TABLE
    # =====================================================

    op.create_table(
        "expense_shares",

        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True
        ),

        sa.Column(
            "expense_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "expenses.id",
                ondelete="CASCADE"
            ),
            nullable=False
        ),

        sa.Column(
            "share_type",
            sa.String(length=10),
            nullable=False
        ),

        sa.Column(
            "family_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "families.id",
                ondelete="CASCADE"
            ),
            nullable=True
        ),

        sa.Column(
            "member_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "family_members.id",
                ondelete="CASCADE"
            ),
            nullable=True
        ),

        sa.Column(
            "friend_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "friends.id",
                ondelete="CASCADE"
            ),
            nullable=True
        ),

        sa.Column(
            "amount",
            sa.Numeric(precision=12, scale=2),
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
    # CREATE SETTLEMENTS TABLE
    # =====================================================

    op.create_table(
        "settlements",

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
            "from_member_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "family_members.id",
                ondelete="CASCADE"
            ),
            nullable=True
        ),

        sa.Column(
            "from_friend_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "friends.id",
                ondelete="CASCADE"
            ),
            nullable=True
        ),

        sa.Column(
            "to_member_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "family_members.id",
                ondelete="CASCADE"
            ),
            nullable=True
        ),

        sa.Column(
            "to_friend_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey(
                "friends.id",
                ondelete="CASCADE"
            ),
            nullable=True
        ),

        sa.Column(
            "amount",
            sa.Numeric(precision=12, scale=2),
            nullable=False
        ),

        sa.Column(
            "settlement_date",
            sa.Date(),
            nullable=False
        ),

        sa.Column(
            "is_confirmed",
            sa.Boolean(),
            server_default=sa.text("false"),
            nullable=False
        ),

        sa.Column(
            "notes",
            sa.Text(),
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


def downgrade():

    op.drop_table("settlements")

    op.drop_table("expense_shares")

    op.drop_table("expenses")
