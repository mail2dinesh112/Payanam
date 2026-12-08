################################################
# Author                : DINESHKUMAR A
# Created Date          : 30th NOV, 2026
# Last Date Modified    : 30th NOV, 2026
# Description           : Distance, travel time and navigation URL helpers
################################################

import json
import math
import os
import re
from urllib.parse import quote_plus
from urllib.request import Request, urlopen

# =========================================================
# CONSTANTS
# =========================================================

EARTH_RADIUS_KM = 6371.0088

SPEED_ENV = "AVERAGE_TRAVEL_SPEED_KMH"

DEFAULT_SPEED_KMH = 60

GEOCODE_URL = (
    "https://nominatim.openstreetmap.org/search"
    "?format=json&limit=1&q="
)

GEOCODE_HEADERS = {
    "User-Agent": "Payanam/1.0 (trip route planning)"
}

COORDINATE_PATTERNS = (
    r"@(-?\d+\.\d+),(-?\d+\.\d+)",
    r"[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)",
    r"!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)"
)

GEOCODE_CACHE = {}

# =========================================================
# CONFIGURATION
# =========================================================

def average_speed_kmh():

    value = os.getenv(SPEED_ENV)

    if value is None:

        return DEFAULT_SPEED_KMH

    try:

        speed = float(value)

    except (TypeError, ValueError):

        return DEFAULT_SPEED_KMH

    if speed <= 0:

        return DEFAULT_SPEED_KMH

    return speed


# =========================================================
# COORDINATE RESOLUTION
# =========================================================

def coordinates_from_maps_link(link):

    if not link:

        return None

    for pattern in COORDINATE_PATTERNS:

        match = re.search(pattern, link)

        if match:

            return (
                float(match.group(1)),
                float(match.group(2))
            )

    return None


def geocode(value):

    if not value or not value.strip():

        return None

    key = value.strip().lower()

    if key in GEOCODE_CACHE:

        return GEOCODE_CACHE[key]

    try:

        request = Request(
            f"{GEOCODE_URL}{quote_plus(value.strip())}",
            headers=GEOCODE_HEADERS
        )

        with urlopen(request, timeout=4) as response:

            results = json.loads(
                response.read().decode("utf-8")
            )

        if results:

            coordinates = (
                float(results[0]["lat"]),
                float(results[0]["lon"])
            )

            GEOCODE_CACHE[key] = coordinates

            return coordinates

    except Exception:

        return None

    return None


def resolve_coordinates(
    latitude,
    longitude,
    maps_link,
    location,
    name
):

    if latitude is not None and longitude is not None:

        return (
            float(latitude),
            float(longitude)
        )

    from_link = coordinates_from_maps_link(maps_link)

    if from_link:

        return from_link

    resolved = (
        geocode(location)
        or geocode(name)
    )

    if resolved:

        return resolved

    return (
        None,
        None
    )


# =========================================================
# DISTANCE AND TIME
# =========================================================

def distance_km(lat1, lon1, lat2, lon2):

    lat1 = math.radians(float(lat1))

    lat2 = math.radians(float(lat2))

    delta_lat = math.radians(
        float(lat2) - float(lat1)
    )

    delta_lon = math.radians(
        float(lon2) - float(lon1)
    )

    a = (
        math.sin(delta_lat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(delta_lon / 2) ** 2
    )

    c = 2 * math.atan2(
        math.sqrt(a),
        math.sqrt(1 - a)
    )

    return round(EARTH_RADIUS_KM * c, 2)


def travel_minutes(distance):

    if distance is None:

        return None

    return int(
        math.ceil(
            (distance / average_speed_kmh()) * 60
        )
    )


# =========================================================
# NAVIGATION URLS
# =========================================================

def coordinate_text(latitude, longitude):

    if latitude is None or longitude is None:

        return None

    return f"{latitude},{longitude}"


def destination_navigation_url(label, latitude, longitude):

    query = (
        coordinate_text(latitude, longitude)
        or label
    )

    return (
        "https://www.google.com/maps/search/?api=1&query="
        + quote_plus(query)
    )


def direction_navigation_url(
    origin_label,
    origin_lat,
    origin_lon,
    destination_label,
    destination_lat,
    destination_lon
):

    origin = (
        coordinate_text(origin_lat, origin_lon)
        or origin_label
    )

    destination = (
        coordinate_text(destination_lat, destination_lon)
        or destination_label
    )

    return (
        "https://www.google.com/maps/dir/?api=1&origin="
        + quote_plus(origin)
        + "&destination="
        + quote_plus(destination)
    )
