################################################
# Author                : DINESHKUMAR A
# Created Date          : 01st DEC, 2026
# Last Date Modified    : 01st DEC, 2026
# Description           : Shared trip route calculation service
################################################

from decimal import Decimal

from sqlalchemy.orm import Session

from api.common.models import (
    Trip,
    Destination
)

from api.common.geo_rules import (
    average_speed_kmh,
    distance_km,
    travel_minutes,
    destination_navigation_url,
    direction_navigation_url
)

# =========================================================
# HELPERS
# =========================================================

def iso(value):

    return value.isoformat() if value else None


def serialize_destination_point(destination):

    latitude = (
        float(destination.latitude)
        if destination.latitude is not None
        else None
    )

    longitude = (
        float(destination.longitude)
        if destination.longitude is not None
        else None
    )

    return {
        "id": str(destination.id),

        "name": destination.name,

        "location": destination.location,

        "latitude": latitude,

        "longitude": longitude,

        "has_coordinates": (
            latitude is not None and longitude is not None
        ),

        "display_order": destination.display_order,

        "navigation_url": destination_navigation_url(
            destination.name,
            latitude,
            longitude
        ),

        "created_at": iso(destination.created_at)
    }


def build_leg(origin, destination):

    origin_lat = origin["latitude"]

    origin_lon = origin["longitude"]

    destination_lat = destination["latitude"]

    destination_lon = destination["longitude"]

    available = (
        origin_lat is not None
        and origin_lon is not None
        and destination_lat is not None
        and destination_lon is not None
    )

    if available:

        distance = distance_km(
            origin_lat,
            origin_lon,
            destination_lat,
            destination_lon
        )

        duration = travel_minutes(distance)

        status = "ok"

    else:

        distance = None

        duration = None

        status = "unavailable"

    return {
        "from_id": origin["id"],

        "from_name": origin["name"],

        "to_id": destination["id"],

        "to_name": destination["name"],

        "distance_km": distance,

        "duration_minutes": duration,

        "status": status,

        "navigation_url": direction_navigation_url(
            origin["name"],
            origin_lat,
            origin_lon,
            destination["name"],
            destination_lat,
            destination_lon
        )
    }


# =========================================================
# ROUTE CALCULATION
# =========================================================

def calculate_route(db: Session, trip_id):

    trip = db.query(Trip).filter(
        Trip.id == str(trip_id)
    ).first()

    if not trip:

        return None

    destinations = db.query(Destination).filter(
        Destination.trip_id == str(trip_id)
    ).order_by(
        Destination.display_order.asc()
    ).all()

    points = [
        serialize_destination_point(destination)
        for destination in destinations
    ]

    legs = []

    for index in range(len(points) - 1):

        legs.append(
            build_leg(
                points[index],
                points[index + 1]
            )
        )

    valid_legs = [
        leg
        for leg in legs
        if leg["status"] == "ok"
    ]

    total_distance = (
        round(
            sum(
                leg["distance_km"]
                for leg in valid_legs
            ),
            2
        )
        if valid_legs
        else None
    )

    total_duration = (
        sum(
            leg["duration_minutes"]
            for leg in valid_legs
        )
        if valid_legs
        else None
    )

    if not legs:

        availability = "no_route"

    elif valid_legs:

        availability = "available"

    else:

        availability = "unavailable"

    return {
        "trip_id": str(trip.id),

        "destination_count": len(points),

        "destinations": points,

        "legs": legs,

        "total_distance_km": total_distance,

        "total_duration_minutes": total_duration,

        "unavailable_leg_count": len(legs) - len(valid_legs),

        "average_speed_kmh": average_speed_kmh(),

        "availability": availability
    }
