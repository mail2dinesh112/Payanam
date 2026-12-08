################################################
# Author                : DINESHKUMAR A
# Created Date          : 01st DEC, 2026
# Last Date Modified    : 01st DEC, 2026
# Description           : Shared dashboard expense reporting helpers
################################################

from decimal import Decimal, ROUND_HALF_UP

from sqlalchemy.orm import Session

from api.common.models import (
    FamilyMember,
    Friend,
    TripFamily,
    TripFamilyMember,
    TripFriend,
    Trip,
    Destination,
    Expense,
    ExpenseShare,
    Settlement
)

TWO_PLACES = Decimal("0.01")

# =========================================================
# MONEY HELPERS
# =========================================================

def money(value):

    return Decimal(str(value)).quantize(
        TWO_PLACES,
        rounding=ROUND_HALF_UP
    )


def as_float(value):

    return float(value) if value is not None else None

# =========================================================
# COUNT HELPERS
# =========================================================

def participant_count(db: Session, trip, trip_id):

    if trip.trip_type == "FAMILY":

        rows = db.query(FamilyMember.id).join(
            TripFamilyMember,
            TripFamilyMember.member_id == FamilyMember.id
        ).join(
            TripFamily,
            TripFamily.id == TripFamilyMember.trip_family_id
        ).filter(
            TripFamily.trip_id == str(trip_id)
        ).all()

    else:

        rows = db.query(Friend.id).join(
            TripFriend,
            TripFriend.friend_id == Friend.id
        ).filter(
            TripFriend.trip_id == str(trip_id)
        ).all()

    return len(rows)


def destination_count(db: Session, trip_id):

    return db.query(Destination).filter(
        Destination.trip_id == str(trip_id)
    ).count()

# =========================================================
# EXPENSE CATEGORY TOTALS
# =========================================================

def category_totals(db: Session, trip_id):

    expenses = db.query(Expense).filter(
        Expense.trip_id == str(trip_id)
    ).all()

    totals = {
        "INDIVIDUAL": Decimal("0.00"),
        "FAMILY": Decimal("0.00"),
        "COMMON": Decimal("0.00")
    }

    for expense in expenses:

        if expense.category in totals:

            totals[expense.category] += money(expense.amount)

    total = sum(
        totals.values(),
        Decimal("0.00")
    )

    return {
        "total": total,
        "individual": totals["INDIVIDUAL"],
        "family": totals["FAMILY"],
        "common": totals["COMMON"],
        "expense_count": len(expenses)
    }

# =========================================================
# SETTLEMENT COUNTS
# =========================================================

def settlement_counts(db: Session, trip_id):

    settlements = db.query(Settlement).filter(
        Settlement.trip_id == str(trip_id)
    ).all()

    return {
        "confirmed": sum(
            1 for item in settlements
            if item.is_confirmed
        ),
        "pending": sum(
            1 for item in settlements
            if not item.is_confirmed
        )
    }

# =========================================================
# FAMILY-WISE EXPENSE SUMMARY
# =========================================================

def family_expense_summary(db: Session, trip_id):

    links = db.query(TripFamily).filter(
        TripFamily.trip_id == str(trip_id)
    ).all()

    rows = db.query(
        ExpenseShare,
        Expense
    ).join(
        Expense,
        Expense.id == ExpenseShare.expense_id
    ).filter(
        Expense.trip_id == str(trip_id)
    ).all()

    direct = {}

    common = {}

    for share, expense in rows:

        if share.share_type != "FAMILY" or not share.family_id:

            continue

        family_id = str(share.family_id)

        if expense.category == "FAMILY":

            direct[family_id] = (
                direct.get(family_id, Decimal("0.00"))
                + money(share.amount)
            )

        elif expense.category == "COMMON":

            common[family_id] = (
                common.get(family_id, Decimal("0.00"))
                + money(share.amount)
            )

    summary = []

    for link in links:

        family_id = str(link.family.id)

        direct_total = direct.get(
            family_id,
            Decimal("0.00")
        )

        common_total = common.get(
            family_id,
            Decimal("0.00")
        )

        summary.append({
            "family_id": family_id,
            "family_name": link.family.name,
            "direct_expenses": direct_total,
            "common_expense_share": common_total,
            "total_responsibility": (
                direct_total + common_total
            )
        })

    return summary
