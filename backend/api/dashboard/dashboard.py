################################################
# Author                : DINESHKUMAR A
# Created Date          : 01st DEC, 2026
# Last Date Modified    : 01st DEC, 2026
# Description           : Trip Dashboard & Reports APIs
################################################

from uuid import UUID
from decimal import Decimal
import logging

from fastapi import (
    APIRouter,
    Depends,
    Query
)

from fastapi.responses import JSONResponse

from sqlalchemy.orm import Session

from api.common.models import (
    Trip,
    TripFamily,
    Expense,
    ExpenseShare
)

from api.common.session import get_db

from api.common.route_service import calculate_route

from api.common.expense_reporting import (
    as_float,
    participant_count,
    destination_count,
    category_totals,
    settlement_counts,
    family_expense_summary,
    money
)

from api.trip.trip import (
    get_trip_by_id,
    calculate_trip_status
)

from api.expenses.expense import (
    calculate_balances,
    serialize_balances
)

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
# SERIALIZERS
# =========================================================

def serialize_expense_totals(totals):

    return {
        "total": as_float(totals["total"]),

        "individual": as_float(totals["individual"]),

        "family": as_float(totals["family"]),

        "common": as_float(totals["common"]),

        "expense_count": totals["expense_count"]
    }


def serialize_family_summary(summary):

    return [
        {
            "family_id": item["family_id"],

            "family_name": item["family_name"],

            "direct_expenses": as_float(
                item["direct_expenses"]
            ),

            "common_expense_share": as_float(
                item["common_expense_share"]
            ),

            "total_responsibility": as_float(
                item["total_responsibility"]
            )
        }
        for item in summary
    ]


def serialize_trip_info(trip):

    return {
        "id": str(trip.id),

        "name": trip.name,

        "trip_type": trip.trip_type,

        "starting_location": trip.starting_location,

        "start_date": (
            trip.start_date.isoformat()
            if trip.start_date
            else None
        ),

        "end_date": (
            trip.end_date.isoformat()
            if trip.end_date
            else None
        ),

        "status": (
            calculate_trip_status(
                trip.start_date,
                trip.end_date
            )
        ),

        "is_archived": trip.is_archived
    }

# =========================================================
# GET TRIP DASHBOARD
# =========================================================

@router.get(
    "/trips/{trip_id}/dashboard",
    operation_id="get_trip_dashboard",
    tags=["Authorized API"],
    description="Retrieve the consolidated dashboard for a trip"
)
def get_trip_dashboard(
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

        totals = category_totals(db, trip.id)

        settlements = settlement_counts(db, trip.id)

        route = calculate_route(db, trip.id)

        balances = calculate_balances(db, trip.id)

        public_balances = serialize_balances(balances)

        total_paid = sum(
            (
                item["paid"]
                for item in balances["entries"].values()
                if item["type"] != "FAMILY"
            ),
            0
        )

        family_summary = (
            serialize_family_summary(
                family_expense_summary(db, trip.id)
            )
            if trip.trip_type == "FAMILY"
            else None
        )

        data = {
            "trip": serialize_trip_info(trip),

            "counts": {
                "participants": (
                    participant_count(db, trip, trip.id)
                ),
                "destinations": (
                    destination_count(db, trip.id)
                ),
                "expenses": totals["expense_count"]
            },

            "expenses": serialize_expense_totals(totals),

            "financial": {
                "total_paid": as_float(total_paid),

                "confirmed_settlements": (
                    settlements["confirmed"]
                ),

                "pending_settlements": (
                    settlements["pending"]
                ),

                "participants": public_balances["participants"],

                "families": public_balances["families"]
            },

            "route": {
                "total_distance_km": (
                    route["total_distance_km"]
                    if route
                    else None
                ),
                "total_duration_minutes": (
                    route["total_duration_minutes"]
                    if route
                    else None
                ),
                "availability": (
                    route["availability"]
                    if route
                    else "no_route"
                )
            },

            "family_summary": family_summary
        }

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Dashboard retrieved successfully"
                ),
                "data": data
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving dashboard"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET TRIP HISTORY
# =========================================================

@router.get(
    "/dashboard/history",
    operation_id="get_trip_history",
    tags=["Authorized API"],
    description="Retrieve completed and archived trips with report summaries"
)
def get_trip_history(
    db: Session = Depends(get_db)
):

    try:

        trips = db.query(Trip).all()

        history = []

        for trip in trips:

            status = calculate_trip_status(
                trip.start_date,
                trip.end_date
            )

            if not trip.is_archived and status != "Completed":

                continue

            totals = category_totals(db, trip.id)

            route = calculate_route(db, trip.id)

            history.append({
                "id": str(trip.id),

                "name": trip.name,

                "trip_type": trip.trip_type,

                "start_date": (
                    trip.start_date.isoformat()
                    if trip.start_date
                    else None
                ),

                "end_date": (
                    trip.end_date.isoformat()
                    if trip.end_date
                    else None
                ),

                "status": status,

                "is_archived": trip.is_archived,

                "participants": (
                    participant_count(db, trip, trip.id)
                ),

                "destinations": (
                    destination_count(db, trip.id)
                ),

                "total_expenses": as_float(totals["total"]),

                "total_distance_km": (
                    route["total_distance_km"]
                    if route
                    else None
                )
            })

        history.sort(
            key=lambda item: item["start_date"] or "",
            reverse=True
        )

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Trip history retrieved successfully"
                ),
                "data": history
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving trip history"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET GLOBAL DASHBOARD OVERVIEW
# =========================================================

@router.get(
    "/dashboard/overview",
    operation_id="get_dashboard_overview",
    tags=["Authorized API"],
    description="Retrieve aggregated dashboard KPIs, charts and reports"
)
def get_dashboard_overview(
    trip_id: UUID | None = Query(
        None,
        description="Filter all data by one trip"
    ),
    family_id: UUID | None = Query(
        None,
        description="Filter by a family of the selected trip"
    ),
    db: Session = Depends(get_db)
):

    try:

        if family_id and not trip_id:

            return JSONResponse(
                status_code=400,
                content={
                    "message": (
                        "Select a trip before filtering by family"
                    )
                }
            )

        if trip_id:

            selected = db.query(Trip).filter(
                Trip.id == str(trip_id)
            ).first()

            if not selected:

                return JSONResponse(
                    status_code=404,
                    content={
                        "message": "Trip not found"
                    }
                )

            trips = [selected]

        else:

            trips = db.query(Trip).filter(
                Trip.is_archived == False
            ).all()

        total_travelers = 0

        total_families = 0

        upcoming_trips = 0

        total_distance = Decimal("0.00")

        distance_available = False

        category_totals_all = {
            "INDIVIDUAL": Decimal("0.00"),
            "FAMILY": Decimal("0.00"),
            "COMMON": Decimal("0.00")
        }

        trip_expenses = []

        distance_by_trip = []

        traveler_distribution = []

        family_travelers = []

        monthly_expenses = {}

        recent_activities = []

        recent_trips = []

        for trip in trips:

            status = calculate_trip_status(
                trip.start_date,
                trip.end_date
            )

            if status == "Upcoming":

                upcoming_trips += 1

            totals = category_totals(db, trip.id)

            route = calculate_route(db, trip.id)

            participants = participant_count(
                db,
                trip,
                trip.id
            )

            links = db.query(TripFamily).filter(
                TripFamily.trip_id == str(trip.id)
            ).all()

            total_travelers += participants

            total_families += len(links)

            if route and route["total_distance_km"] is not None:

                total_distance += money(
                    route["total_distance_km"]
                )

                distance_available = True

            trip_expenses.append({
                "trip_id": str(trip.id),
                "trip_name": trip.name,
                "total": totals["total"]
            })

            distance_by_trip.append({
                "trip_id": str(trip.id),
                "trip_name": trip.name,
                "distance_km": (
                    route["total_distance_km"]
                    if route
                    else None
                )
            })

            traveler_distribution.append({
                "trip_id": str(trip.id),
                "trip_name": trip.name,
                "travelers": participants
            })

            for link in links:

                family_travelers.append({
                    "family_id": str(link.family.id),
                    "family_name": link.family.name,
                    "trip_id": str(trip.id),
                    "travelers": len(link.family.members)
                })

            for category in category_totals_all:

                category_totals_all[category] += (
                    totals[category.lower()]
                )

            expenses = db.query(Expense).filter(
                Expense.trip_id == str(trip.id)
            ).all()

            for expense in expenses:

                month = (
                    expense.expense_date.strftime("%Y-%m")
                    if expense.expense_date
                    else "Unknown"
                )

                monthly_expenses[month] = (
                    monthly_expenses.get(month, Decimal("0.00"))
                    + money(expense.amount)
                )

                recent_activities.append({
                    "id": str(expense.id),
                    "trip_id": str(trip.id),
                    "trip_name": trip.name,
                    "name": expense.name,
                    "amount": money(expense.amount),
                    "date": (
                        expense.expense_date.isoformat()
                        if expense.expense_date
                        else None
                    ),
                    "category": expense.category
                })

            recent_trips.append({
                "trip_id": str(trip.id),
                "name": trip.name,
                "status": status,
                "start_date": (
                    trip.start_date.isoformat()
                    if trip.start_date
                    else None
                ),
                "expenses": totals["total"]
            })

        total_expenses = sum(
            category_totals_all.values(),
            Decimal("0.00")
        )

        # =====================================================
        # FAMILY FILTER
        # =====================================================

        if family_id:

            link = db.query(TripFamily).filter(
                TripFamily.trip_id == str(trip_id),
                TripFamily.family_id == str(family_id)
            ).first()

            if not link:

                return JSONResponse(
                    status_code=400,
                    content={
                        "message": (
                            "Family is not part of this trip"
                        )
                    }
                )

            summary = next(
                (
                    item
                    for item in family_expense_summary(
                        db,
                        trip_id
                    )
                    if item["family_id"] == str(family_id)
                ),
                None
            )

            direct = (
                summary["direct_expenses"]
                if summary
                else Decimal("0.00")
            )

            common_share = (
                summary["common_expense_share"]
                if summary
                else Decimal("0.00")
            )

            total_expenses = direct + common_share

            category_totals_all = {
                "INDIVIDUAL": Decimal("0.00"),
                "FAMILY": direct,
                "COMMON": common_share
            }

            total_travelers = len(link.family.members)

            family_travelers = [
                item
                for item in family_travelers
                if item["family_id"] == str(family_id)
            ]

            monthly_expenses = {}

            shares = db.query(ExpenseShare).join(
                Expense,
                Expense.id == ExpenseShare.expense_id
            ).filter(
                Expense.trip_id == str(trip_id),
                ExpenseShare.family_id == str(family_id)
            ).all()

            for share in shares:

                expense = db.query(Expense).filter(
                    Expense.id == share.expense_id
                ).first()

                if not expense:

                    continue

                month = (
                    expense.expense_date.strftime("%Y-%m")
                    if expense.expense_date
                    else "Unknown"
                )

                monthly_expenses[month] = (
                    monthly_expenses.get(
                        month,
                        Decimal("0.00")
                    )
                    + money(share.amount)
                )

            trip_expenses = [
                {
                    "trip_id": str(trip_id),
                    "trip_name": trips[0].name,
                    "total": total_expenses
                }
            ]

            traveler_distribution = [
                {
                    "trip_id": str(trip_id),
                    "trip_name": trips[0].name,
                    "travelers": total_travelers
                }
            ]

        recent_activities.sort(
            key=lambda item: item["date"] or "",
            reverse=True
        )

        recent_trips.sort(
            key=lambda item: item["start_date"] or "",
            reverse=True
        )

        data = {
            "filters": {
                "trip_id": (
                    str(trip_id)
                    if trip_id
                    else None
                ),
                "family_id": (
                    str(family_id)
                    if family_id
                    else None
                )
            },

            "kpis": {
                "total_trips": len(trips),
                "total_travelers": total_travelers,
                "total_families": total_families,
                "total_expenses": as_float(total_expenses),
                "total_distance_km": (
                    float(total_distance)
                    if distance_available
                    else None
                ),
                "upcoming_trips": upcoming_trips
            },

            "charts": {
                "trip_expenses": [
                    {
                        "trip_id": item["trip_id"],
                        "trip_name": item["trip_name"],
                        "total": as_float(item["total"])
                    }
                    for item in trip_expenses
                ],
                "expense_categories": {
                    key: as_float(value)
                    for key, value in
                    category_totals_all.items()
                },
                "traveler_distribution": traveler_distribution,
                "family_travelers": family_travelers,
                "distance_by_trip": [
                    {
                        "trip_id": item["trip_id"],
                        "trip_name": item["trip_name"],
                        "distance_km": item["distance_km"]
                    }
                    for item in distance_by_trip
                ],
                "monthly_expenses": [
                    {
                        "month": month,
                        "total": as_float(amount)
                    }
                    for month, amount in sorted(
                        monthly_expenses.items()
                    )
                ]
            },

            "reports": {
                "recent_trips": [
                    {
                        "trip_id": item["trip_id"],
                        "name": item["name"],
                        "status": item["status"],
                        "start_date": item["start_date"],
                        "expenses": as_float(item["expenses"])
                    }
                    for item in recent_trips[:5]
                ],
                "recent_activities": [
                    {
                        "id": item["id"],
                        "trip_id": item["trip_id"],
                        "trip_name": item["trip_name"],
                        "name": item["name"],
                        "amount": as_float(item["amount"]),
                        "date": item["date"],
                        "category": item["category"]
                    }
                    for item in recent_activities[:5]
                ],
                "average_expense_per_trip": (
                    as_float(total_expenses / len(trips))
                    if trips
                    else None
                ),
                "trips_with_expenses": sum(
                    1 for item in trip_expenses
                    if item["total"] > 0
                )
            }
        }

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Dashboard overview retrieved successfully"
                ),
                "data": data
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving dashboard overview"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )
