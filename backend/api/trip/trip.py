################################################
# Author                : DINESHKUMAR A
# Created Date          : 27th NOV, 2026
# Last Date Modified    : 27th NOV, 2026
# Description           : Trip Management APIs
################################################

from uuid import UUID
from datetime import date, datetime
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
    Destination,
    SightseeingPlace
)

from api.common.session import get_db

from api.common.location_rules import is_valid_maps_link

from api.common.geo_rules import (
    resolve_coordinates,
    destination_navigation_url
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
# CONSTANTS
# =========================================================

TRIP_TYPES = (
    "FAMILY",
    "FRIENDS"
)

TRIP_STATUSES = (
    "Planning",
    "Upcoming",
    "Ongoing",
    "Completed"
)

# =========================================================
# REQUEST MODELS
# =========================================================

class TripRequestModel(BaseModel):

    trip_id: UUID | None = None

    name: str = Field(
        ...,
        max_length=200,
        description="Trip name"
    )

    trip_type: str = Field(
        ...,
        max_length=20,
        description="Trip type - FAMILY or FRIENDS"
    )

    starting_location: str = Field(
        ...,
        max_length=200,
        description="Location from which the trip starts"
    )

    start_date: date = Field(
        ...,
        description="Trip start date"
    )

    end_date: date = Field(
        ...,
        description="Trip end date"
    )

    estimated_budget: float | None = Field(
        None,
        description="Approximate trip budget"
    )

    description: str | None = Field(
        None,
        max_length=2000,
        description="Additional trip information"
    )


class DestinationRequestModel(BaseModel):

    destination_id: UUID | None = None

    name: str = Field(
        ...,
        max_length=200,
        description="Destination name"
    )

    location: str | None = Field(
        None,
        max_length=200,
        description="Destination location (optional)"
    )

    maps_link: str | None = Field(
        None,
        max_length=500,
        description="Google Maps link (optional)"
    )

    latitude: float | None = Field(
        None,
        description="Destination latitude (optional)"
    )

    longitude: float | None = Field(
        None,
        description="Destination longitude (optional)"
    )

    description: str | None = Field(
        None,
        max_length=2000,
        description="Additional destination information"
    )


class DestinationReorderRequestModel(BaseModel):

    destination_ids: list[UUID] = Field(
        ...,
        description="Destination IDs in the required order"
    )

# =========================================================
# VALIDATION HELPERS
# =========================================================

def validate_trip_request(request):

    name = request.name.strip() if request.name else ""

    if not name:

        return None, "Trip name is required"

    trip_type = (
        request.trip_type.strip().upper()
        if request.trip_type
        else ""
    )

    if trip_type not in TRIP_TYPES:

        return None, "Trip type must be FAMILY or FRIENDS"

    starting_location = (
        request.starting_location.strip()
        if request.starting_location
        else ""
    )

    if not starting_location:

        return None, "Starting location is required"

    if not request.start_date:

        return None, "Start date is required"

    if not request.end_date:

        return None, "End date is required"

    if request.end_date < request.start_date:

        return None, (
            "End date must be greater than or equal to start date"
        )

    budget = request.estimated_budget

    if budget is not None and budget < 0:

        return None, (
            "Estimated budget must be a non-negative amount"
        )

    description = (
        request.description.strip()
        if request.description
        else None
    )

    return {
        "name": name,
        "trip_type": trip_type,
        "starting_location": starting_location,
        "start_date": request.start_date,
        "end_date": request.end_date,
        "estimated_budget": budget,
        "description": description
    }, None


def validate_destination_request(request):

    name = request.name.strip() if request.name else ""

    if not name:

        return None, "Destination name is required"

    location = (
        request.location.strip()
        if request.location
        else None
    )

    maps_link = (
        request.maps_link.strip()
        if request.maps_link
        else None
    )

    if not is_valid_maps_link(maps_link):

        return None, "Invalid Google Maps link"

    if request.latitude is not None:
        if request.latitude < -90 or request.latitude > 90:

            return None, "Latitude must be between -90 and 90"

    if request.longitude is not None:
        if request.longitude < -180 or request.longitude > 180:

            return None, "Longitude must be between -180 and 180"

    coordinates = resolve_coordinates(
        request.latitude,
        request.longitude,
        maps_link,
        location,
        name
    )

    description = (
        request.description.strip()
        if request.description
        else None
    )

    return {
        "name": name,
        "location": location,
        "maps_link": maps_link,
        "latitude": coordinates[0],
        "longitude": coordinates[1],
        "description": description
    }, None

# =========================================================
# LOOKUP HELPERS
# =========================================================

def get_trip_by_id(db, trip_id):

    return db.query(Trip).filter(
        Trip.id == str(trip_id)
    ).first()


def get_destination_by_id(db, trip_id, destination_id):

    return db.query(Destination).filter(
        Destination.id == str(destination_id),

        Destination.trip_id == str(trip_id)
    ).first()

# =========================================================
# TRIP STATUS
# =========================================================

def calculate_trip_status(start_date, end_date):

    today = date.today()

    if today > end_date:

        return "Completed"

    if today >= start_date:

        return "Ongoing"

    if (start_date - today).days <= 7:

        return "Upcoming"

    return "Planning"

# =========================================================
# SERIALIZERS
# =========================================================

def serialize_place(place):

    return {
        "id": str(place.id),

        "name": place.name,

        "location": place.location,

        "maps_link": place.maps_link,

        "description": place.description,

        "display_order": place.display_order,

        "created_at": (
            place.created_at.isoformat()
            if place.created_at
            else None
        ),

        "updated_at": (
            place.updated_at.isoformat()
            if place.updated_at
            else None
        )
    }


def serialize_destination(destination):

    return {
        "id": str(destination.id),

        "name": destination.name,

        "location": destination.location,

        "maps_link": destination.maps_link,

        "latitude": (
            float(destination.latitude)
            if destination.latitude is not None
            else None
        ),

        "longitude": (
            float(destination.longitude)
            if destination.longitude is not None
            else None
        ),

        "navigation_url": destination_navigation_url(
            destination.name,
            destination.latitude,
            destination.longitude
        ),

        "places": [
            serialize_place(place)
            for place in destination.places
        ],

        "description": destination.description,

        "display_order": destination.display_order,

        "created_at": (
            destination.created_at.isoformat()
            if destination.created_at
            else None
        ),

        "updated_at": (
            destination.updated_at.isoformat()
            if destination.updated_at
            else None
        )
    }


def serialize_trip(trip, include_destinations=False):

    data = {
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

        "estimated_budget": (
            float(trip.estimated_budget)
            if trip.estimated_budget is not None
            else None
        ),

        "description": trip.description,

        "is_archived": trip.is_archived,

        "created_at": (
            trip.created_at.isoformat()
            if trip.created_at
            else None
        ),

        "updated_at": (
            trip.updated_at.isoformat()
            if trip.updated_at
            else None
        )
    }

    if include_destinations:

        data["destinations"] = [
            serialize_destination(destination)
            for destination in trip.destinations
        ]

    return data

# =========================================================
# CREATE TRIP
# =========================================================

@router.post(
    "/trips",
    operation_id="create_trip",
    tags=["Authorized API"],
    description="Create a new Family or Friends trip"
)
def create_trip(
    request: TripRequestModel,
    db: Session = Depends(get_db)
):

    try:

        # =====================================================
        # VALIDATE REQUEST
        # =====================================================

        values, error = validate_trip_request(request)

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        # =====================================================
        # CREATE TRIP
        # =====================================================

        new_trip = Trip(
            name=values["name"],
            trip_type=values["trip_type"],
            starting_location=values["starting_location"],
            start_date=values["start_date"],
            end_date=values["end_date"],
            estimated_budget=values["estimated_budget"],
            description=values["description"],
            is_archived=False
        )

        db.add(new_trip)

        db.commit()

        db.refresh(new_trip)

        return JSONResponse(
            status_code=201,
            content={
                "message": (
                    "Trip created successfully"
                ),
                "data": (
                    serialize_trip(
                        new_trip,
                        include_destinations=True
                    )
                )
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error creating trip"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET TRIPS
# =========================================================

@router.get(
    "/trips",
    operation_id="get_trips",
    tags=["Authorized API"],
    description=(
        "Retrieve trips with optional trip type, status and name filters"
    )
)
def get_trips(
    trip_type: str | None = Query(
        None,
        description="Filter by trip type - FAMILY or FRIENDS"
    ),
    status: str | None = Query(
        None,
        description=(
            "Filter by status - Planning, Upcoming, Ongoing, Completed"
        )
    ),
    search: str | None = Query(
        None,
        description="Search trips by name"
    ),
    include_archived: bool = Query(
        False,
        description="Include archived trips (Trip History)"
    ),
    db: Session = Depends(get_db)
):

    try:

        # =====================================================
        # VALIDATE FILTERS
        # =====================================================

        type_filter = None

        if trip_type:

            type_filter = trip_type.strip().upper()

            if type_filter not in TRIP_TYPES:

                return JSONResponse(
                    status_code=400,
                    content={
                        "message": (
                            "Trip type must be FAMILY or FRIENDS"
                        )
                    }
                )

        status_filter = None

        if status:

            status_filter = status.strip().title()

            if status_filter not in TRIP_STATUSES:

                return JSONResponse(
                    status_code=400,
                    content={
                        "message": "Invalid trip status"
                    }
                )

        # =====================================================
        # BUILD QUERY
        # =====================================================

        query = db.query(Trip)

        if not include_archived:

            query = query.filter(
                Trip.is_archived == False
            )

        if type_filter:

            query = query.filter(
                Trip.trip_type == type_filter
            )

        if search:

            keyword = f"%{search.strip()}%"

            query = query.filter(
                Trip.name.ilike(keyword)
            )

        trips = query.order_by(
            Trip.start_date.asc()
        ).all()

        # =====================================================
        # APPLY DYNAMIC STATUS FILTER
        # =====================================================

        data = []

        for trip in trips:

            if status_filter:

                if (
                    calculate_trip_status(
                        trip.start_date,
                        trip.end_date
                    )
                    != status_filter
                ):
                    continue

            data.append(
                serialize_trip(trip)
            )

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Trips retrieved successfully"
                ),
                "data": data
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving trips"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET TRIP DETAILS
# =========================================================

@router.get(
    "/trips/{trip_id}",
    operation_id="get_trip",
    tags=["Authorized API"],
    description="Retrieve a trip with its destinations"
)
def get_trip(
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

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Trip retrieved successfully"
                ),
                "data": (
                    serialize_trip(
                        trip,
                        include_destinations=True
                    )
                )
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving trip"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# UPDATE TRIP
# =========================================================

@router.put(
    "/trips/{trip_id}",
    operation_id="update_trip",
    tags=["Authorized API"],
    description="Update an existing trip"
)
def update_trip(
    trip_id: UUID,
    request: TripRequestModel,
    db: Session = Depends(get_db)
):

    try:

        # =====================================================
        # FIND TRIP
        # =====================================================

        trip = get_trip_by_id(db, trip_id)

        if not trip:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Trip not found"
                }
            )

        # =====================================================
        # VALIDATE REQUEST
        # =====================================================

        values, error = validate_trip_request(request)

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        # =====================================================
        # UPDATE TRIP
        # =====================================================

        trip.name = values["name"]

        trip.trip_type = values["trip_type"]

        trip.starting_location = values["starting_location"]

        trip.start_date = values["start_date"]

        trip.end_date = values["end_date"]

        trip.estimated_budget = values["estimated_budget"]

        trip.description = values["description"]

        trip.updated_at = datetime.utcnow()

        db.commit()

        db.refresh(trip)

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Trip updated successfully"
                ),
                "data": (
                    serialize_trip(
                        trip,
                        include_destinations=True
                    )
                )
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error updating trip"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# ARCHIVE TRIP
# =========================================================

@router.patch(
    "/trips/{trip_id}/archive",
    operation_id="archive_trip",
    tags=["Authorized API"],
    description="Archive a trip"
)
def archive_trip(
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

        trip.is_archived = True

        trip.updated_at = datetime.utcnow()

        db.commit()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Trip archived successfully"
                )
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error archiving trip"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# RESTORE TRIP
# =========================================================

@router.patch(
    "/trips/{trip_id}/restore",
    operation_id="restore_trip",
    tags=["Authorized API"],
    description="Restore an archived trip"
)
def restore_trip(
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

        trip.is_archived = False

        trip.updated_at = datetime.utcnow()

        db.commit()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Trip restored successfully"
                )
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error restoring trip"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# DELETE TRIP
# =========================================================

@router.delete(
    "/trips/{trip_id}",
    operation_id="delete_trip",
    tags=["Authorized API"],
    description="Permanently delete a trip and its related data"
)
def delete_trip(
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

        # =====================================================
        # DELETE TRIP AND RELATED DESTINATIONS
        # =====================================================

        db.delete(trip)

        db.commit()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Trip deleted successfully"
                )
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error deleting trip"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# ADD DESTINATION
# =========================================================

@router.post(
    "/trips/{trip_id}/destinations",
    operation_id="add_destination",
    tags=["Authorized API"],
    description="Add a destination to a trip"
)
def add_destination(
    trip_id: UUID,
    request: DestinationRequestModel,
    db: Session = Depends(get_db)
):

    try:

        # =====================================================
        # FIND TRIP
        # =====================================================

        trip = get_trip_by_id(db, trip_id)

        if not trip:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Trip not found"
                }
            )

        # =====================================================
        # VALIDATE REQUEST
        # =====================================================

        values, error = validate_destination_request(request)

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        # =====================================================
        # DETERMINE DISPLAY ORDER
        # =====================================================

        last_destination = db.query(Destination).filter(
            Destination.trip_id == str(trip_id)
        ).order_by(
            Destination.display_order.desc()
        ).first()

        display_order = (
            last_destination.display_order + 1
            if last_destination
            else 1
        )

        # =====================================================
        # CREATE DESTINATION
        # =====================================================

        new_destination = Destination(
            trip_id=trip.id,
            name=values["name"],
            location=values["location"],
            maps_link=values["maps_link"],
            latitude=values["latitude"],
            longitude=values["longitude"],
            description=values["description"],
            display_order=display_order
        )

        db.add(new_destination)

        db.commit()

        db.refresh(new_destination)

        return JSONResponse(
            status_code=201,
            content={
                "message": (
                    "Destination added successfully"
                ),
                "data": (
                    serialize_destination(new_destination)
                )
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error adding destination"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET DESTINATIONS
# =========================================================

@router.get(
    "/trips/{trip_id}/destinations",
    operation_id="get_destinations",
    tags=["Authorized API"],
    description="Retrieve all destinations of a trip"
)
def get_destinations(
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

        destinations = db.query(Destination).filter(
            Destination.trip_id == str(trip_id)
        ).order_by(
            Destination.display_order.asc()
        ).all()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Destinations retrieved successfully"
                ),
                "data": [
                    serialize_destination(destination)
                    for destination in destinations
                ]
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving destinations"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# REORDER DESTINATIONS
# =========================================================

@router.patch(
    "/trips/{trip_id}/destinations/reorder",
    operation_id="reorder_destinations",
    tags=["Authorized API"],
    description="Reorder the destinations of a trip"
)
def reorder_destinations(
    trip_id: UUID,
    request: DestinationReorderRequestModel,
    db: Session = Depends(get_db)
):

    try:

        # =====================================================
        # FIND TRIP
        # =====================================================

        trip = get_trip_by_id(db, trip_id)

        if not trip:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Trip not found"
                }
            )

        # =====================================================
        # VALIDATE DESTINATION IDs
        # =====================================================

        destination_ids = [
            str(destination_id)
            for destination_id in request.destination_ids
        ]

        if not destination_ids:

            return JSONResponse(
                status_code=400,
                content={
                    "message": (
                        "At least one destination ID is required"
                    )
                }
            )

        if len(set(destination_ids)) != len(destination_ids):

            return JSONResponse(
                status_code=400,
                content={
                    "message": (
                        "Duplicate destination IDs are not allowed"
                    )
                }
            )

        destinations = db.query(Destination).filter(
            Destination.trip_id == str(trip_id)
        ).all()

        trip_destination_ids = [
            str(destination.id)
            for destination in destinations
        ]

        if set(destination_ids) != set(trip_destination_ids):

            return JSONResponse(
                status_code=400,
                content={
                    "message": (
                        "Destination IDs must match the trip destinations"
                    )
                }
            )

        # =====================================================
        # UPDATE DISPLAY ORDER
        # =====================================================

        for index, destination_id in enumerate(destination_ids):

            destination = get_destination_by_id(
                db,
                trip_id,
                destination_id
            )

            destination.display_order = index + 1

            destination.updated_at = datetime.utcnow()

        db.commit()

        updated_destinations = db.query(Destination).filter(
            Destination.trip_id == str(trip_id)
        ).order_by(
            Destination.display_order.asc()
        ).all()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Destinations reordered successfully"
                ),
                "data": [
                    serialize_destination(destination)
                    for destination in updated_destinations
                ]
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error reordering destinations"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# UPDATE DESTINATION
# =========================================================

@router.put(
    "/trips/{trip_id}/destinations/{destination_id}",
    operation_id="update_destination",
    tags=["Authorized API"],
    description="Update a destination of a trip"
)
def update_destination(
    trip_id: UUID,
    destination_id: UUID,
    request: DestinationRequestModel,
    db: Session = Depends(get_db)
):

    try:

        # =====================================================
        # FIND DESTINATION
        # =====================================================

        destination = get_destination_by_id(
            db,
            trip_id,
            destination_id
        )

        if not destination:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Destination not found"
                }
            )

        # =====================================================
        # VALIDATE REQUEST
        # =====================================================

        values, error = validate_destination_request(request)

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        # =====================================================
        # UPDATE DESTINATION
        # =====================================================

        destination.name = values["name"]

        destination.location = values["location"]

        destination.maps_link = values["maps_link"]

        destination.latitude = values["latitude"]

        destination.longitude = values["longitude"]

        destination.description = values["description"]

        destination.updated_at = datetime.utcnow()

        db.commit()

        db.refresh(destination)

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Destination updated successfully"
                ),
                "data": (
                    serialize_destination(destination)
                )
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error updating destination"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# DELETE DESTINATION
# =========================================================

@router.delete(
    "/trips/{trip_id}/destinations/{destination_id}",
    operation_id="delete_destination",
    tags=["Authorized API"],
    description="Remove a destination from a trip"
)
def delete_destination(
    trip_id: UUID,
    destination_id: UUID,
    db: Session = Depends(get_db)
):

    try:

        # =====================================================
        # FIND DESTINATION
        # =====================================================

        destination = get_destination_by_id(
            db,
            trip_id,
            destination_id
        )

        if not destination:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Destination not found"
                }
            )

        # =====================================================
        # DELETE AND RENUMBER DESTINATIONS
        # =====================================================

        db.delete(destination)

        db.flush()

        remaining_destinations = db.query(Destination).filter(
            Destination.trip_id == str(trip_id)
        ).order_by(
            Destination.display_order.asc()
        ).all()

        for index, remaining in enumerate(remaining_destinations):

            remaining.display_order = index + 1

            remaining.updated_at = datetime.utcnow()

        db.commit()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Destination removed successfully"
                )
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error removing destination"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )
