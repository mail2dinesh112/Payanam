################################################
# Author                : DINESHKUMAR A
# Created Date          : 30th NOV, 2026
# Last Date Modified    : 30th NOV, 2026
# Description           : Destination & Itinerary Planning APIs
################################################

from uuid import UUID
from datetime import datetime
import logging

from fastapi import (
    APIRouter,
    Depends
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
# REQUEST MODELS
# =========================================================

class PlaceRequestModel(BaseModel):

    place_id: UUID | None = None

    name: str = Field(
        ...,
        max_length=200,
        description="Sightseeing place name"
    )

    location: str | None = Field(
        None,
        max_length=200,
        description="Location or address"
    )

    maps_link: str | None = Field(
        None,
        max_length=500,
        description="Google Maps link"
    )

    description: str | None = Field(
        None,
        max_length=2000,
        description="Additional place information"
    )


class PlaceReorderRequestModel(BaseModel):

    place_ids: list[UUID] = Field(
        ...,
        description="Place IDs in the required order"
    )

# =========================================================
# VALIDATION HELPERS
# =========================================================

def validate_place_request(request):

    name = request.name.strip() if request.name else ""

    if not name:

        return None, "Sightseeing place name is required"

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

    description = (
        request.description.strip()
        if request.description
        else None
    )

    return {
        "name": name,
        "location": location,
        "maps_link": maps_link,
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


def get_place_by_id(db, destination_id, place_id):

    return db.query(SightseeingPlace).filter(
        SightseeingPlace.id == str(place_id),

        SightseeingPlace.destination_id == str(destination_id)
    ).first()

# =========================================================
# SERIALIZERS
# =========================================================

def iso(value):

    return value.isoformat() if value else None


def serialize_place(place):

    return {
        "id": str(place.id),

        "name": place.name,

        "location": place.location,

        "maps_link": place.maps_link,

        "description": place.description,

        "display_order": place.display_order,

        "created_at": iso(place.created_at),

        "updated_at": iso(place.updated_at)
    }


def serialize_itinerary_destination(destination):

    return {
        "id": str(destination.id),

        "name": destination.name,

        "location": destination.location,

        "maps_link": destination.maps_link,

        "description": destination.description,

        "display_order": destination.display_order,

        "places": [
            serialize_place(place)
            for place in destination.places
        ]
    }

# =========================================================
# GET ITINERARY
# =========================================================

@router.get(
    "/trips/{trip_id}/itinerary",
    operation_id="get_itinerary",
    tags=["Authorized API"],
    description="Retrieve the ordered itinerary of destinations and places"
)
def get_itinerary(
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

        data = {
            "trip_id": str(trip.id),

            "destination_count": len(destinations),

            "place_count": sum(
                len(destination.places)
                for destination in destinations
            ),

            "destinations": [
                serialize_itinerary_destination(destination)
                for destination in destinations
            ]
        }

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Itinerary retrieved successfully"
                ),
                "data": data
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving itinerary"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# ADD SIGHTSEEING PLACE
# =========================================================

@router.post(
    "/trips/{trip_id}/destinations/{destination_id}/places",
    operation_id="add_sightseeing_place",
    tags=["Authorized API"],
    description="Add a sightseeing place to a destination"
)
def add_sightseeing_place(
    trip_id: UUID,
    destination_id: UUID,
    request: PlaceRequestModel,
    db: Session = Depends(get_db)
):

    try:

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

        values, error = validate_place_request(request)

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        last_place = db.query(SightseeingPlace).filter(
            SightseeingPlace.destination_id == str(destination_id)
        ).order_by(
            SightseeingPlace.display_order.desc()
        ).first()

        display_order = (
            last_place.display_order + 1
            if last_place
            else 1
        )

        place = SightseeingPlace(
            destination_id=destination.id,
            name=values["name"],
            location=values["location"],
            maps_link=values["maps_link"],
            description=values["description"],
            display_order=display_order
        )

        db.add(place)

        db.commit()

        db.refresh(place)

        return JSONResponse(
            status_code=201,
            content={
                "message": (
                    "Sightseeing place added successfully"
                ),
                "data": serialize_place(place)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error adding sightseeing place"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET SIGHTSEEING PLACES
# =========================================================

@router.get(
    "/trips/{trip_id}/destinations/{destination_id}/places",
    operation_id="get_sightseeing_places",
    tags=["Authorized API"],
    description="Retrieve ordered sightseeing places of a destination"
)
def get_sightseeing_places(
    trip_id: UUID,
    destination_id: UUID,
    db: Session = Depends(get_db)
):

    try:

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

        places = db.query(SightseeingPlace).filter(
            SightseeingPlace.destination_id == str(destination_id)
        ).order_by(
            SightseeingPlace.display_order.asc()
        ).all()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Sightseeing places retrieved successfully"
                ),
                "data": [
                    serialize_place(place)
                    for place in places
                ]
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving sightseeing places"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# REORDER SIGHTSEEING PLACES
# =========================================================

@router.patch(
    "/trips/{trip_id}/destinations/{destination_id}/places/reorder",
    operation_id="reorder_sightseeing_places",
    tags=["Authorized API"],
    description="Reorder sightseeing places within a destination"
)
def reorder_sightseeing_places(
    trip_id: UUID,
    destination_id: UUID,
    request: PlaceReorderRequestModel,
    db: Session = Depends(get_db)
):

    try:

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

        place_ids = [
            str(place_id)
            for place_id in request.place_ids
        ]

        if not place_ids:

            return JSONResponse(
                status_code=400,
                content={
                    "message": (
                        "At least one place ID is required"
                    )
                }
            )

        if len(set(place_ids)) != len(place_ids):

            return JSONResponse(
                status_code=400,
                content={
                    "message": (
                        "Duplicate place IDs are not allowed"
                    )
                }
            )

        places = db.query(SightseeingPlace).filter(
            SightseeingPlace.destination_id == str(destination_id)
        ).all()

        destination_place_ids = [
            str(place.id)
            for place in places
        ]

        if set(place_ids) != set(destination_place_ids):

            return JSONResponse(
                status_code=400,
                content={
                    "message": (
                        "Place IDs must match the destination places"
                    )
                }
            )

        for index, place_id in enumerate(place_ids):

            place = get_place_by_id(
                db,
                destination_id,
                place_id
            )

            place.display_order = index + 1

            place.updated_at = datetime.utcnow()

        db.commit()

        updated_places = db.query(SightseeingPlace).filter(
            SightseeingPlace.destination_id == str(destination_id)
        ).order_by(
            SightseeingPlace.display_order.asc()
        ).all()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Sightseeing places reordered successfully"
                ),
                "data": [
                    serialize_place(place)
                    for place in updated_places
                ]
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error reordering sightseeing places"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# UPDATE SIGHTSEEING PLACE
# =========================================================

@router.put(
    "/trips/{trip_id}/destinations/{destination_id}/places/{place_id}",
    operation_id="update_sightseeing_place",
    tags=["Authorized API"],
    description="Update a sightseeing place"
)
def update_sightseeing_place(
    trip_id: UUID,
    destination_id: UUID,
    place_id: UUID,
    request: PlaceRequestModel,
    db: Session = Depends(get_db)
):

    try:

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

        place = get_place_by_id(
            db,
            destination_id,
            place_id
        )

        if not place:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Sightseeing place not found"
                }
            )

        values, error = validate_place_request(request)

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        place.name = values["name"]

        place.location = values["location"]

        place.maps_link = values["maps_link"]

        place.description = values["description"]

        place.updated_at = datetime.utcnow()

        db.commit()

        db.refresh(place)

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Sightseeing place updated successfully"
                ),
                "data": serialize_place(place)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error updating sightseeing place"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# DELETE SIGHTSEEING PLACE
# =========================================================

@router.delete(
    "/trips/{trip_id}/destinations/{destination_id}/places/{place_id}",
    operation_id="delete_sightseeing_place",
    tags=["Authorized API"],
    description="Remove a sightseeing place from a destination"
)
def delete_sightseeing_place(
    trip_id: UUID,
    destination_id: UUID,
    place_id: UUID,
    db: Session = Depends(get_db)
):

    try:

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

        place = get_place_by_id(
            db,
            destination_id,
            place_id
        )

        if not place:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Sightseeing place not found"
                }
            )

        db.delete(place)

        db.flush()

        remaining = db.query(SightseeingPlace).filter(
            SightseeingPlace.destination_id == str(destination_id)
        ).order_by(
            SightseeingPlace.display_order.asc()
        ).all()

        for index, item in enumerate(remaining):

            item.display_order = index + 1

            item.updated_at = datetime.utcnow()

        db.commit()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Sightseeing place removed successfully"
                )
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error removing sightseeing place"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )
