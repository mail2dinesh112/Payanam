################################################
# Author                : DINESHKUMAR A
# Created Date          : 30th NOV, 2026
# Last Date Modified    : 30th NOV, 2026
# Description           : Expense Management APIs
################################################

from uuid import UUID
from datetime import date, datetime
from decimal import Decimal, ROUND_DOWN, ROUND_HALF_UP
import logging

from fastapi import (
    APIRouter,
    Depends,
    Query
)

from fastapi.responses import JSONResponse

from pydantic import (
    BaseModel,
    Field
)

from sqlalchemy.orm import Session

from api.common.models import (
    Trip,
    Family,
    FamilyMember,
    Friend,
    TripFamily,
    TripFamilyMember,
    TripFriend,
    Expense,
    ExpenseShare,
    Settlement
)

from api.common.session import get_db

# =========================================================
# LOGGER
# =========================================================

logging.basicConfig(level=logging.INFO)

logger = logging.getLogger(__name__)

# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api",
    responses={404: {"description": "Not found"}}
)

# =========================================================
# CONSTANTS
# =========================================================

EXPENSE_CATEGORIES = (
    "INDIVIDUAL",
    "FAMILY",
    "COMMON"
)

SPLIT_METHODS = (
    "EQUAL_FAMILY",
    "EQUAL_PERSON",
    "CUSTOM"
)

SHARE_TYPES = (
    "FAMILY",
    "MEMBER",
    "FRIEND"
)

TWO_PLACES = Decimal("0.01")

# =========================================================
# REQUEST MODELS
# =========================================================

class ExpenseShareRequestModel(BaseModel):

    share_type: str = Field(
        ...,
        description="FAMILY / MEMBER / FRIEND"
    )

    family_id: UUID | None = Field(
        None,
        description="Family beneficiary"
    )

    member_id: UUID | None = Field(
        None,
        description="Member beneficiary"
    )

    friend_id: UUID | None = Field(
        None,
        description="Friend beneficiary"
    )

    amount: float | None = Field(
        None,
        description="Custom share amount"
    )


class ExpenseRequestModel(BaseModel):

    expense_id: UUID | None = None

    name: str = Field(
        ...,
        max_length=200,
        description="Expense name"
    )

    amount: float = Field(
        ...,
        description="Expense amount"
    )

    expense_date: date = Field(
        ...,
        description="Expense date"
    )

    category: str = Field(
        ...,
        description="INDIVIDUAL / FAMILY / COMMON"
    )

    paid_by_member_id: UUID | None = Field(
        None,
        description="Member who paid"
    )

    paid_by_friend_id: UUID | None = Field(
        None,
        description="Friend who paid"
    )

    owner_member_id: UUID | None = Field(
        None,
        description="Individual expense owner"
    )

    owner_friend_id: UUID | None = Field(
        None,
        description="Individual expense owner"
    )

    owner_family_id: UUID | None = Field(
        None,
        description="Family expense owner"
    )

    split_method: str | None = Field(
        None,
        description="EQUAL_FAMILY / EQUAL_PERSON / CUSTOM"
    )

    shares: list[ExpenseShareRequestModel] = Field(
        default_factory=list,
        description="Common expense beneficiaries"
    )

    notes: str | None = Field(
        None,
        max_length=2000,
        description="Optional notes"
    )


class SettlementRequestModel(BaseModel):

    settlement_id: UUID | None = None

    from_member_id: UUID | None = Field(
        None,
        description="Member making the payment"
    )

    from_friend_id: UUID | None = Field(
        None,
        description="Friend making the payment"
    )

    to_member_id: UUID | None = Field(
        None,
        description="Member receiving the payment"
    )

    to_friend_id: UUID | None = Field(
        None,
        description="Friend receiving the payment"
    )

    amount: float = Field(
        ...,
        description="Settlement amount"
    )

    settlement_date: date = Field(
        ...,
        description="Settlement date"
    )

    notes: str | None = Field(
        None,
        max_length=2000,
        description="Optional notes"
    )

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


def participant_key(share_type, identifier):

    return f"{share_type}:{identifier}"


def key_from_member(member_id):

    return participant_key(
        "MEMBER",
        str(member_id)
    )


def key_from_friend(friend_id):

    return participant_key(
        "FRIEND",
        str(friend_id)
    )


def key_from_family(family_id):

    return participant_key(
        "FAMILY",
        str(family_id)
    )

# =========================================================
# LOOKUP HELPERS
# =========================================================

def get_trip_by_id(db, trip_id):

    return db.query(Trip).filter(
        Trip.id == str(trip_id)
    ).first()


def get_trip_member_ids(db, trip_id):

    rows = db.query(FamilyMember.id).join(
        TripFamilyMember,
        TripFamilyMember.member_id == FamilyMember.id
    ).join(
        TripFamily,
        TripFamily.id == TripFamilyMember.trip_family_id
    ).filter(
        TripFamily.trip_id == str(trip_id)
    ).all()

    return {
        str(row[0])
        for row in rows
    }


def get_trip_family_ids(db, trip_id):

    rows = db.query(Family.id).join(
        TripFamily,
        TripFamily.family_id == Family.id
    ).filter(
        TripFamily.trip_id == str(trip_id)
    ).all()

    return {
        str(row[0])
        for row in rows
    }


def get_trip_friend_ids(db, trip_id):

    rows = db.query(Friend.id).join(
        TripFriend,
        TripFriend.friend_id == Friend.id
    ).filter(
        TripFriend.trip_id == str(trip_id)
    ).all()

    return {
        str(row[0])
        for row in rows
    }


def get_expense(db, trip_id, expense_id):

    return db.query(Expense).filter(
        Expense.id == str(expense_id),

        Expense.trip_id == str(trip_id)
    ).first()


def get_settlement(db, trip_id, settlement_id):

    return db.query(Settlement).filter(
        Settlement.id == str(settlement_id),

        Settlement.trip_id == str(trip_id)
    ).first()

# =========================================================
# VALIDATION HELPERS
# =========================================================

def validate_name(value, label):

    name = value.strip() if value else ""

    if not name:

        return None, f"{label} is required"

    return name, None


def validate_member_reference(db, request, trip, member_ids, friend_ids):

    if trip.trip_type == "FAMILY":

        if request.paid_by_friend_id:

            return None, (
                "A Family trip must use family members as payees"
            )

        if not request.paid_by_member_id:

            return None, "Payer is required"

        if str(request.paid_by_member_id) not in member_ids:

            return None, (
                "Payer must be a participant in this trip"
            )

        return {
            "member_id": request.paid_by_member_id,
            "friend_id": None
        }, None

    if not request.paid_by_friend_id:

        return None, "Payer is required"

    if str(request.paid_by_friend_id) not in friend_ids:

        return None, "Payer must be a participant in this trip"

    return {
        "member_id": None,
        "friend_id": request.paid_by_friend_id
    }, None


def validate_share_reference(db, share, member_ids, family_ids, friend_ids):

    share_type = share.share_type.strip().upper()

    if share_type not in SHARE_TYPES:

        return None, "Invalid share type"

    if share_type == "FAMILY":

        if not share.family_id:

            return None, "Family beneficiary is required"

        if str(share.family_id) not in family_ids:

            return None, (
                "Family beneficiary must belong to this trip"
            )

        return {
            "share_type": share_type,
            "family_id": share.family_id,
            "member_id": None,
            "friend_id": None
        }, None

    if share_type == "MEMBER":

        if not share.member_id:

            return None, "Member beneficiary is required"

        if str(share.member_id) not in member_ids:

            return None, (
                "Member beneficiary must belong to this trip"
            )

        return {
            "share_type": share_type,
            "family_id": None,
            "member_id": share.member_id,
            "friend_id": None
        }, None

    if not share.friend_id:

        return None, "Friend beneficiary is required"

    if str(share.friend_id) not in friend_ids:

        return None, (
            "Friend beneficiary must belong to this trip"
        )

    return {
        "share_type": share_type,
        "family_id": None,
        "member_id": None,
        "friend_id": share.friend_id
    }, None


def validate_expense_request(db, trip, request):

    name, error = validate_name(request.name, "Expense name")

    if error:

        return None, error

    amount = money(request.amount)

    if amount <= 0:

        return None, "Expense amount must be greater than zero"

    if not request.expense_date:

        return None, "Expense date is required"

    category = (
        request.category.strip().upper()
        if request.category
        else ""
    )

    if category not in EXPENSE_CATEGORIES:

        return None, "Invalid expense category"

    member_ids = get_trip_member_ids(db, trip.id)

    family_ids = get_trip_family_ids(db, trip.id)

    friend_ids = get_trip_friend_ids(db, trip.id)

    payer, error = validate_member_reference(
        db,
        request,
        trip,
        member_ids,
        friend_ids
    )

    if error:

        return None, error

    values = {
        "name": name,
        "amount": amount,
        "expense_date": request.expense_date,
        "category": category,
        "payer": payer,
        "owner_member_id": None,
        "owner_friend_id": None,
        "owner_family_id": None,
        "split_method": None,
        "shares": [],
        "notes": (
            request.notes.strip()
            if request.notes
            else None
        )
    }

    # =====================================================
    # INDIVIDUAL EXPENSE
    # =====================================================

    if category == "INDIVIDUAL":

        if trip.trip_type == "FAMILY":

            if (
                not request.owner_member_id
                or str(request.owner_member_id) not in member_ids
            ):

                return None, (
                    "Select a valid member as the expense owner"
                )

            values["owner_member_id"] = request.owner_member_id

        else:

            if (
                not request.owner_friend_id
                or str(request.owner_friend_id) not in friend_ids
            ):

                return None, (
                    "Select a valid friend as the expense owner"
                )

            values["owner_friend_id"] = request.owner_friend_id

    # =====================================================
    # FAMILY EXPENSE
    # =====================================================

    elif category == "FAMILY":

        if trip.trip_type != "FAMILY":

            return None, (
                "Family expenses are only available for Family trips"
            )

        if (
            not request.owner_family_id
            or str(request.owner_family_id) not in family_ids
        ):

            return None, (
                "Select a valid family as the expense owner"
            )

        values["owner_family_id"] = request.owner_family_id

    # =====================================================
    # COMMON EXPENSE
    # =====================================================

    else:

        split_method = (
            request.split_method.strip().upper()
            if request.split_method
            else ""
        )

        if split_method not in SPLIT_METHODS:

            return None, "Select a valid splitting method"

        if request.shares:

            seen = set()

            for share in request.shares:

                share_values, error = validate_share_reference(
                    db,
                    share,
                    member_ids,
                    family_ids,
                    friend_ids
                )

                if error:

                    return None, error

                identity = participant_key(
                    share_values["share_type"],
                    str(
                        share_values["family_id"]
                        or share_values["member_id"]
                        or share_values["friend_id"]
                    )
                )

                if identity in seen:

                    return None, (
                        "A beneficiary cannot be selected twice"
                    )

                seen.add(identity)

                share_values["amount"] = (
                    money(share.amount)
                    if share.amount is not None
                    else None
                )

                values["shares"].append(share_values)

        if not values["shares"]:

            return None, "Select at least one beneficiary"

        if split_method == "CUSTOM":

            if any(
                item["amount"] is None or item["amount"] < 0
                for item in values["shares"]
            ):

                return None, (
                    "Enter a valid amount for every custom share"
                )

            total = sum(
                (item["amount"] for item in values["shares"]),
                Decimal("0.00")
            )

            if total != amount:

                return None, (
                    "Custom shares must total the expense amount"
                )

        values["split_method"] = split_method

    return values, None


def build_share_values(values):

    amount = values["amount"]

    category = values["category"]

    # =====================================================
    # SINGLE BENEFICIARY
    # =====================================================

    if category == "INDIVIDUAL":

        if values["owner_member_id"]:

            return [{
                "share_type": "MEMBER",
                "family_id": None,
                "member_id": values["owner_member_id"],
                "friend_id": None,
                "amount": amount
            }]

        return [{
            "share_type": "FRIEND",
            "family_id": None,
            "member_id": None,
            "friend_id": values["owner_friend_id"],
            "amount": amount
        }]

    if category == "FAMILY":

        return [{
            "share_type": "FAMILY",
            "family_id": values["owner_family_id"],
            "member_id": None,
            "friend_id": None,
            "amount": amount
        }]

    # =====================================================
    # CUSTOM COMMON SPLIT
    # =====================================================

    if values["split_method"] == "CUSTOM":

        return [
            {
                "share_type": item["share_type"],
                "family_id": item["family_id"],
                "member_id": item["member_id"],
                "friend_id": item["friend_id"],
                "amount": item["amount"]
            }
            for item in values["shares"]
        ]

    # =====================================================
    # EQUAL COMMON SPLIT
    # =====================================================

    count = len(values["shares"])

    base = (amount / count).quantize(
        TWO_PLACES,
        rounding=ROUND_DOWN
    )

    allocated = Decimal("0.00")

    result = []

    for index, item in enumerate(values["shares"]):

        if index == count - 1:

            share_amount = amount - allocated

        else:

            share_amount = base

            allocated += base

        result.append({
            "share_type": item["share_type"],
            "family_id": item["family_id"],
            "member_id": item["member_id"],
            "friend_id": item["friend_id"],
            "amount": share_amount
        })

    return result


def create_shares(db, expense_id, share_values):

    for item in share_values:

        db.add(
            ExpenseShare(
                expense_id=expense_id,
                share_type=item["share_type"],
                family_id=item["family_id"],
                member_id=item["member_id"],
                friend_id=item["friend_id"],
                amount=item["amount"]
            )
        )

# =========================================================
# SERIALIZERS
# =========================================================

def iso(value):

    return value.isoformat() if value else None


def serialize_share(share):

    return {
        "id": str(share.id),

        "share_type": share.share_type,

        "family_id": (
            str(share.family_id)
            if share.family_id
            else None
        ),

        "member_id": (
            str(share.member_id)
            if share.member_id
            else None
        ),

        "friend_id": (
            str(share.friend_id)
            if share.friend_id
            else None
        ),

        "amount": as_float(share.amount)
    }


def serialize_expense(expense, include_shares=True):

    data = {
        "id": str(expense.id),

        "name": expense.name,

        "amount": as_float(expense.amount),

        "expense_date": iso(expense.expense_date),

        "category": expense.category,

        "paid_by_member_id": (
            str(expense.paid_by_member_id)
            if expense.paid_by_member_id
            else None
        ),

        "paid_by_friend_id": (
            str(expense.paid_by_friend_id)
            if expense.paid_by_friend_id
            else None
        ),

        "owner_member_id": (
            str(expense.owner_member_id)
            if expense.owner_member_id
            else None
        ),

        "owner_friend_id": (
            str(expense.owner_friend_id)
            if expense.owner_friend_id
            else None
        ),

        "owner_family_id": (
            str(expense.owner_family_id)
            if expense.owner_family_id
            else None
        ),

        "split_method": expense.split_method,

        "notes": expense.notes,

        "created_at": iso(expense.created_at),

        "updated_at": iso(expense.updated_at)
    }

    if include_shares:

        data["shares"] = [
            serialize_share(share)
            for share in expense.shares
        ]

    return data


def serialize_settlement(settlement):

    return {
        "id": str(settlement.id),

        "from_member_id": (
            str(settlement.from_member_id)
            if settlement.from_member_id
            else None
        ),

        "from_friend_id": (
            str(settlement.from_friend_id)
            if settlement.from_friend_id
            else None
        ),

        "to_member_id": (
            str(settlement.to_member_id)
            if settlement.to_member_id
            else None
        ),

        "to_friend_id": (
            str(settlement.to_friend_id)
            if settlement.to_friend_id
            else None
        ),

        "amount": as_float(settlement.amount),

        "settlement_date": iso(settlement.settlement_date),

        "is_confirmed": settlement.is_confirmed,

        "notes": settlement.notes,

        "created_at": iso(settlement.created_at),

        "updated_at": iso(settlement.updated_at)
    }

# =========================================================
# BALANCE CALCULATION
# =========================================================

def calculate_balances(db, trip_id):

    expenses = db.query(Expense).filter(
        Expense.trip_id == str(trip_id)
    ).all()

    shares = db.query(ExpenseShare).join(
        Expense,
        Expense.id == ExpenseShare.expense_id
    ).filter(
        Expense.trip_id == str(trip_id)
    ).all()

    settlements = db.query(Settlement).filter(
        Settlement.trip_id == str(trip_id),

        Settlement.is_confirmed == True
    ).all()

    members = db.query(FamilyMember).join(
        TripFamilyMember,
        TripFamilyMember.member_id == FamilyMember.id
    ).join(
        TripFamily,
        TripFamily.id == TripFamilyMember.trip_family_id
    ).filter(
        TripFamily.trip_id == str(trip_id)
    ).all()

    friends = db.query(Friend).join(
        TripFriend,
        TripFriend.friend_id == Friend.id
    ).filter(
        TripFriend.trip_id == str(trip_id)
    ).all()

    families = db.query(Family).join(
        TripFamily,
        TripFamily.family_id == Family.id
    ).filter(
        TripFamily.trip_id == str(trip_id)
    ).all()

    entries = {}

    def entry_for(key):

        if key not in entries:

            entries[key] = {
                "paid": Decimal("0.00"),
                "responsibility": Decimal("0.00"),
                "settled_paid": Decimal("0.00"),
                "settled_received": Decimal("0.00")
            }

        return entries[key]

    for member in members:

        entry_for(key_from_member(member.id))

    for friend in friends:

        entry_for(key_from_friend(friend.id))

    for family in families:

        entry_for(key_from_family(family.id))

    for expense in expenses:

        if expense.paid_by_member_id:

            key = key_from_member(expense.paid_by_member_id)

        else:

            key = key_from_friend(expense.paid_by_friend_id)

        entry_for(key)["paid"] += money(expense.amount)

    for share in shares:

        if share.share_type == "FAMILY":

            key = key_from_family(share.family_id)

        elif share.share_type == "MEMBER":

            key = key_from_member(share.member_id)

        else:

            key = key_from_friend(share.friend_id)

        entry_for(key)["responsibility"] += money(share.amount)

    for settlement in settlements:

        if settlement.from_member_id:

            from_key = key_from_member(settlement.from_member_id)

        else:

            from_key = key_from_friend(settlement.from_friend_id)

        if settlement.to_member_id:

            to_key = key_from_member(settlement.to_member_id)

        else:

            to_key = key_from_friend(settlement.to_friend_id)

        amount = money(settlement.amount)

        entry_for(from_key)["settled_paid"] += amount

        entry_for(to_key)["settled_received"] += amount

    name_map = {}

    for member in members:

        name_map[key_from_member(member.id)] = member.name

    for friend in friends:

        name_map[key_from_friend(friend.id)] = friend.name

    for family in families:

        name_map[key_from_family(family.id)] = family.name

    for key, values in entries.items():

        values["type"] = key.split(":")[0]

        values["id"] = key.split(":")[1]

        values["name"] = name_map.get(key, "Unknown")

        values["balance"] = (
            values["paid"]
            - values["responsibility"]
            - values["settled_received"]
            + values["settled_paid"]
        )

    total_expenses = sum(
        (money(expense.amount) for expense in expenses),
        Decimal("0.00")
    )

    return {
        "entries": entries,
        "total_expenses": total_expenses,
        "expense_count": len(expenses),
        "settlement_count": len(settlements)
    }


def serialize_balance_entry(entry):

    return {
        "type": entry["type"],

        "id": entry["id"],

        "name": entry["name"],

        "paid": as_float(entry["paid"]),

        "responsibility": as_float(entry["responsibility"]),

        "settled_paid": as_float(entry["settled_paid"]),

        "settled_received": as_float(entry["settled_received"]),

        "balance": as_float(entry["balance"])
    }


def serialize_balances(data):

    entries = list(data["entries"].values())

    return {
        "total_expenses": as_float(data["total_expenses"]),

        "expense_count": data["expense_count"],

        "confirmed_settlement_count": data["settlement_count"],

        "participants": [
            serialize_balance_entry(entry)
            for entry in entries
            if entry["type"] != "FAMILY"
        ],

        "families": [
            serialize_balance_entry(entry)
            for entry in entries
            if entry["type"] == "FAMILY"
        ]
    }

# =========================================================
# SETTLEMENT VALIDATION
# =========================================================

def validate_settlement_request(db, trip, request):

    amount = money(request.amount)

    if amount <= 0:

        return None, "Settlement amount must be greater than zero"

    if not request.settlement_date:

        return None, "Settlement date is required"

    member_ids = get_trip_member_ids(db, trip.id)

    friend_ids = get_trip_friend_ids(db, trip.id)

    if trip.trip_type == "FAMILY":

        from_id = request.from_member_id

        to_id = request.to_member_id

        valid_ids = member_ids

    else:

        from_id = request.from_friend_id

        to_id = request.to_friend_id

        valid_ids = friend_ids

    if not from_id or str(from_id) not in valid_ids:

        return None, "Select a valid payer from this trip"

    if not to_id or str(to_id) not in valid_ids:

        return None, "Select a valid receiver from this trip"

    if str(from_id) == str(to_id):

        return None, "Payer and receiver must be different"

    return {
        "from_member_id": (
            from_id
            if trip.trip_type == "FAMILY"
            else None
        ),

        "from_friend_id": (
            from_id
            if trip.trip_type == "FRIENDS"
            else None
        ),

        "to_member_id": (
            to_id
            if trip.trip_type == "FAMILY"
            else None
        ),

        "to_friend_id": (
            to_id
            if trip.trip_type == "FRIENDS"
            else None
        ),

        "amount": amount,

        "settlement_date": request.settlement_date,

        "notes": (
            request.notes.strip()
            if request.notes
            else None
        )
    }, None

# =========================================================
# CREATE EXPENSE
# =========================================================

@router.post(
    "/trips/{trip_id}/expenses",
    operation_id="create_expense",
    tags=["Authorized API"],
    description="Create an expense with payer, ownership and calculated shares"
)
def create_expense(
    trip_id: UUID,
    request: ExpenseRequestModel,
    db: Session = Depends(get_db)
):

    try:

        trip = get_trip_by_id(db, trip_id)

        if not trip:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Trip not found"
                }
            )

        values, error = validate_expense_request(db, trip, request)

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        expense = Expense(
            trip_id=trip.id,
            name=values["name"],
            amount=values["amount"],
            expense_date=values["expense_date"],
            category=values["category"],
            paid_by_member_id=values["payer"]["member_id"],
            paid_by_friend_id=values["payer"]["friend_id"],
            owner_member_id=values["owner_member_id"],
            owner_friend_id=values["owner_friend_id"],
            owner_family_id=values["owner_family_id"],
            split_method=values["split_method"],
            notes=values["notes"]
        )

        db.add(expense)

        db.flush()

        create_shares(
            db,
            expense.id,
            build_share_values(values)
        )

        db.commit()

        db.refresh(expense)

        return JSONResponse(
            status_code=201,
            content={
                "message": (
                    "Expense created successfully"
                ),
                "data": serialize_expense(expense)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error creating expense"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET EXPENSES
# =========================================================

@router.get(
    "/trips/{trip_id}/expenses",
    operation_id="get_expenses",
    tags=["Authorized API"],
    description="Retrieve expenses with optional category or participant filters"
)
def get_expenses(
    trip_id: UUID,
    category: str | None = Query(
        None,
        description="Filter by INDIVIDUAL / FAMILY / COMMON"
    ),
    participant_id: UUID | None = Query(
        None,
        description="Filter by a member or friend"
    ),
    family_id: UUID | None = Query(
        None,
        description="Filter by a family"
    ),
    db: Session = Depends(get_db)
):

    try:

        trip = get_trip_by_id(db, trip_id)

        if not trip:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Trip not found"
                }
            )

        category_filter = None

        if category:

            category_filter = category.strip().upper()

            if category_filter not in EXPENSE_CATEGORIES:

                return JSONResponse(
                    status_code=400,
                    content={
                        "message": "Invalid expense category"
                    }
                )

        query = db.query(Expense).filter(
            Expense.trip_id == str(trip_id)
        )

        if category_filter:

            query = query.filter(
                Expense.category == category_filter
            )

        if participant_id:

            query = query.join(
                ExpenseShare,
                ExpenseShare.expense_id == Expense.id
            ).filter(
                (
                    (ExpenseShare.member_id == str(participant_id))
                    |
                    (ExpenseShare.friend_id == str(participant_id))
                )
            ).distinct()

        if family_id:

            query = query.join(
                ExpenseShare,
                ExpenseShare.expense_id == Expense.id
            ).filter(
                ExpenseShare.family_id == str(family_id)
            ).distinct()

        expenses = query.order_by(
            Expense.expense_date.desc(),
            Expense.created_at.desc()
        ).all()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Expenses retrieved successfully"
                ),
                "data": [
                    serialize_expense(expense)
                    for expense in expenses
                ]
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving expenses"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET EXPENSE DETAILS
# =========================================================

@router.get(
    "/trips/{trip_id}/expenses/{expense_id}",
    operation_id="get_expense",
    tags=["Authorized API"],
    description="Retrieve expense details with all shares"
)
def get_expense_details(
    trip_id: UUID,
    expense_id: UUID,
    db: Session = Depends(get_db)
):

    try:

        expense = get_expense(db, trip_id, expense_id)

        if not expense:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Expense not found"
                }
            )

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Expense retrieved successfully"
                ),
                "data": serialize_expense(expense)
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving expense"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# UPDATE EXPENSE
# =========================================================

@router.put(
    "/trips/{trip_id}/expenses/{expense_id}",
    operation_id="update_expense",
    tags=["Authorized API"],
    description="Update an expense and recalculate its shares"
)
def update_expense(
    trip_id: UUID,
    expense_id: UUID,
    request: ExpenseRequestModel,
    db: Session = Depends(get_db)
):

    try:

        trip = get_trip_by_id(db, trip_id)

        if not trip:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Trip not found"
                }
            )

        expense = get_expense(db, trip_id, expense_id)

        if not expense:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Expense not found"
                }
            )

        values, error = validate_expense_request(db, trip, request)

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        expense.name = values["name"]

        expense.amount = values["amount"]

        expense.expense_date = values["expense_date"]

        expense.category = values["category"]

        expense.paid_by_member_id = values["payer"]["member_id"]

        expense.paid_by_friend_id = values["payer"]["friend_id"]

        expense.owner_member_id = values["owner_member_id"]

        expense.owner_friend_id = values["owner_friend_id"]

        expense.owner_family_id = values["owner_family_id"]

        expense.split_method = values["split_method"]

        expense.notes = values["notes"]

        expense.updated_at = datetime.utcnow()

        for share in list(expense.shares):

            db.delete(share)

        db.flush()

        create_shares(
            db,
            expense.id,
            build_share_values(values)
        )

        db.commit()

        db.refresh(expense)

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Expense updated successfully"
                ),
                "data": serialize_expense(expense)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error updating expense"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# DELETE EXPENSE
# =========================================================

@router.delete(
    "/trips/{trip_id}/expenses/{expense_id}",
    operation_id="delete_expense",
    tags=["Authorized API"],
    description="Delete an expense and reverse its balance impact"
)
def delete_expense(
    trip_id: UUID,
    expense_id: UUID,
    db: Session = Depends(get_db)
):

    try:

        expense = get_expense(db, trip_id, expense_id)

        if not expense:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Expense not found"
                }
            )

        db.delete(expense)

        db.commit()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Expense deleted successfully"
                )
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error deleting expense"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET BALANCES
# =========================================================

@router.get(
    "/trips/{trip_id}/balances",
    operation_id="get_balances",
    tags=["Authorized API"],
    description="Calculate participant and family balances from expenses and confirmed settlements"
)
def get_balances(
    trip_id: UUID,
    db: Session = Depends(get_db)
):

    try:

        trip = get_trip_by_id(db, trip_id)

        if not trip:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Trip not found"
                }
            )

        data = calculate_balances(db, trip_id)

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Balances calculated successfully"
                ),
                "data": serialize_balances(data)
            }
        )

    except Exception:

        logger.exception(
            "Error calculating balances"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# CREATE SETTLEMENT
# =========================================================

@router.post(
    "/trips/{trip_id}/settlements",
    operation_id="create_settlement",
    tags=["Authorized API"],
    description="Record a pending settlement between two trip participants"
)
def create_settlement(
    trip_id: UUID,
    request: SettlementRequestModel,
    db: Session = Depends(get_db)
):

    try:

        trip = get_trip_by_id(db, trip_id)

        if not trip:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Trip not found"
                }
            )

        values, error = validate_settlement_request(
            db,
            trip,
            request
        )

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        settlement = Settlement(
            trip_id=trip.id,
            from_member_id=values["from_member_id"],
            from_friend_id=values["from_friend_id"],
            to_member_id=values["to_member_id"],
            to_friend_id=values["to_friend_id"],
            amount=values["amount"],
            settlement_date=values["settlement_date"],
            is_confirmed=False,
            notes=values["notes"]
        )

        db.add(settlement)

        db.commit()

        db.refresh(settlement)

        return JSONResponse(
            status_code=201,
            content={
                "message": (
                    "Settlement recorded successfully"
                ),
                "data": serialize_settlement(settlement)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error recording settlement"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET SETTLEMENTS
# =========================================================

@router.get(
    "/trips/{trip_id}/settlements",
    operation_id="get_settlements",
    tags=["Authorized API"],
    description="Retrieve settlements and their confirmation status"
)
def get_settlements(
    trip_id: UUID,
    db: Session = Depends(get_db)
):

    try:

        trip = get_trip_by_id(db, trip_id)

        if not trip:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Trip not found"
                }
            )

        settlements = db.query(Settlement).filter(
            Settlement.trip_id == str(trip_id)
        ).order_by(
            Settlement.settlement_date.desc()
        ).all()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Settlements retrieved successfully"
                ),
                "data": [
                    serialize_settlement(settlement)
                    for settlement in settlements
                ]
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving settlements"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# CONFIRM SETTLEMENT
# =========================================================

@router.patch(
    "/trips/{trip_id}/settlements/{settlement_id}/confirm",
    operation_id="confirm_settlement",
    tags=["Authorized API"],
    description="Confirm a settlement so it affects outstanding balances"
)
def confirm_settlement(
    trip_id: UUID,
    settlement_id: UUID,
    db: Session = Depends(get_db)
):

    try:

        trip = get_trip_by_id(db, trip_id)

        if not trip:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Trip not found"
                }
            )

        settlement = get_settlement(db, trip_id, settlement_id)

        if not settlement:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Settlement not found"
                }
            )

        if settlement.is_confirmed:

            return JSONResponse(
                status_code=400,
                content={
                    "message": (
                        "Settlement is already confirmed"
                    )
                }
            )

        # =====================================================
        # VALIDATE OUTSTANDING BALANCE
        # =====================================================

        balances = calculate_balances(db, trip_id)

        entries = balances["entries"]

        if settlement.from_member_id:

            from_key = key_from_member(settlement.from_member_id)

        else:

            from_key = key_from_friend(settlement.from_friend_id)

        if settlement.to_member_id:

            to_key = key_from_member(settlement.to_member_id)

        else:

            to_key = key_from_friend(settlement.to_friend_id)

        payer_balance = entries.get(from_key, {}).get(
            "balance",
            Decimal("0.00")
        )

        receiver_balance = entries.get(to_key, {}).get(
            "balance",
            Decimal("0.00")
        )

        if payer_balance >= 0 or receiver_balance <= 0:

            return JSONResponse(
                status_code=400,
                content={
                    "message": (
                        "No outstanding balance to settle "
                        "between these participants"
                    )
                }
            )

        outstanding = min(
            -payer_balance,
            receiver_balance
        )

        if money(settlement.amount) > outstanding:

            return JSONResponse(
                status_code=400,
                content={
                    "message": (
                        "Settlement exceeds the outstanding amount"
                    )
                }
            )

        settlement.is_confirmed = True

        settlement.updated_at = datetime.utcnow()

        db.commit()

        db.refresh(settlement)

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Settlement confirmed successfully"
                ),
                "data": serialize_settlement(settlement)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error confirming settlement"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# DELETE SETTLEMENT
# =========================================================

@router.delete(
    "/trips/{trip_id}/settlements/{settlement_id}",
    operation_id="delete_settlement",
    tags=["Authorized API"],
    description="Delete a settlement record"
)
def delete_settlement(
    trip_id: UUID,
    settlement_id: UUID,
    db: Session = Depends(get_db)
):

    try:

        settlement = get_settlement(db, trip_id, settlement_id)

        if not settlement:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Settlement not found"
                }
            )

        db.delete(settlement)

        db.commit()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Settlement deleted successfully"
                )
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error deleting settlement"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )
