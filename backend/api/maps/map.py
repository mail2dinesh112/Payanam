################################################
# Author                : DINESHKUMAR A
# Created Date          : 30th NOV, 2026
# Last Date Modified    : 01st DEC, 2026
# Description           : Distance & Map Integration APIs
################################################

from uuid import UUID
import logging

from fastapi import (
    APIRouter,
    Depends
)

from fastapi.responses import JSONResponse

from sqlalchemy.orm import Session

from api.common.session import get_db

from api.common.route_service import calculate_route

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
# GET TRIP ROUTE
# =========================================================

@router.get(
    "/trips/{trip_id}/route",
    operation_id="get_trip_route",
    tags=["Authorized API"],
    description="Calculate consecutive destination legs, totals and navigation links"
)
def get_trip_route(
    trip_id: UUID,
    db: Session = Depends(get_db)
):

    try:

        data = calculate_route(db, trip_id)

        if not data:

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
                    "Route calculated successfully"
                ),
                "data": data
            }
        )

    except Exception:

        logger.exception(
            "Error calculating route"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )
