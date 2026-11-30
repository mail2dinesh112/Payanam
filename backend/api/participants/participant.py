################################################
# Author                : DINESHKUMAR A
# Created Date          : 30th NOV, 2026
# Last Date Modified    : 30th NOV, 2026
# Description           : Family & Friends Management APIs
################################################

from uuid import UUID
from datetime import datetime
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
    TripFriend
)

from api.common.session import get_db

from api.common.participant_rules import (
    adult_age_threshold,
    is_adult,
    is_valid_phone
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
# REQUEST MODELS
# =========================================================

class MemberRequestModel(BaseModel):

    member_id: UUID | None = None

    name: str = Field(
        ...,
        max_length=200,
        description="Member name"
    )

    age: int | None = Field(
        None,
        description="Member age"
    )

    phone: str | None = Field(
        None,
        max_length=30,
        description="Phone number"
    )


class FamilyRequestModel(BaseModel):

    family_id: UUID | None = None

    name: str | None = Field(
        None,
        max_length=200,
        description="Family name"
    )

    members: list[MemberRequestModel] = Field(
        default_factory=list,
        description="Family members"
    )


class FriendRequestModel(BaseModel):

    friend_id: UUID | None = None

    name: str | None = Field(
        None,
        max_length=200,
        description="Friend name"
    )

    age: int | None = Field(
        None,
        description="Friend age"
    )

    phone: str | None = Field(
        None,
        max_length=30,
        description="Phone number"
    )

# =========================================================
# VALIDATION HELPERS
# =========================================================

def validate_name(value, label):

    name = value.strip() if value else ""

    if not name:

        return None, f"{label} is required"

    return name, None


def validate_age(age):

    if age is not None and age < 0:

        return "Age must be a non-negative value"

    return None


def validate_phone(phone):

    if not is_valid_phone(phone):

        return "Phone number is not valid"

    return None


def validate_member(request):

    name, error = validate_name(request.name, "Member name")

    if error:

        return None, error

    error = validate_age(request.age)

    if error:

        return None, error

    error = validate_phone(request.phone)

    if error:

        return None, error

    return {
        "name": name,
        "age": request.age,
        "phone": (
            request.phone.strip()
            if request.phone
            else None
        )
    }, None


def validate_friend(request):

    name, error = validate_name(request.name, "Friend name")

    if error:

        return None, error

    error = validate_age(request.age)

    if error:

        return None, error

    error = validate_phone(request.phone)

    if error:

        return None, error

    return {
        "name": name,
        "age": request.age,
        "phone": (
            request.phone.strip()
            if request.phone
            else None
        )
    }, None

# =========================================================
# LOOKUP HELPERS
# =========================================================

def get_trip_by_id(db, trip_id):

    return db.query(Trip).filter(
        Trip.id == str(trip_id)
    ).first()


def get_family_by_id(db, family_id):

    return db.query(Family).filter(
        Family.id == str(family_id)
    ).first()


def get_member_by_id(db, family_id, member_id):

    return db.query(FamilyMember).filter(
        FamilyMember.id == str(member_id),

        FamilyMember.family_id == str(family_id)
    ).first()


def get_friend_by_id(db, friend_id):

    return db.query(Friend).filter(
        Friend.id == str(friend_id)
    ).first()


def get_trip_family(db, trip_id, family_id):

    return db.query(TripFamily).filter(
        TripFamily.trip_id == str(trip_id),

        TripFamily.family_id == str(family_id)
    ).first()


def get_trip_family_member(db, trip_family_id, member_id):

    return db.query(TripFamilyMember).filter(
        TripFamilyMember.trip_family_id == str(trip_family_id),

        TripFamilyMember.member_id == str(member_id)
    ).first()


def get_trip_friend(db, trip_id, friend_id):

    return db.query(TripFriend).filter(
        TripFriend.trip_id == str(trip_id),

        TripFriend.friend_id == str(friend_id)
    ).first()


def validate_trip_type(trip, expected_type, action):

    if trip.trip_type != expected_type:

        return JSONResponse(
            status_code=400,
            content={
                "message": (
                    f"{action} is only available for "
                    f"{expected_type.title()} trips"
                )
            }
        )

    return None

# =========================================================
# SERIALIZERS
# =========================================================

def iso(value):

    return value.isoformat() if value else None


def serialize_member(member):

    return {
        "id": str(member.id),

        "name": member.name,

        "age": member.age,

        "phone": member.phone,

        "is_adult": (
            is_adult(member.age)
            if member.age is not None
            else None
        ),

        "created_at": iso(member.created_at),

        "updated_at": iso(member.updated_at)
    }


def serialize_family(family, include_members=True):

    data = {
        "id": str(family.id),

        "name": family.name,

        "created_at": iso(family.created_at),

        "updated_at": iso(family.updated_at)
    }

    if include_members:

        data["members"] = [
            serialize_member(member)
            for member in family.members
        ]

    return data


def serialize_friend(friend):

    return {
        "id": str(friend.id),

        "name": friend.name,

        "age": friend.age,

        "phone": friend.phone,

        "is_adult": (
            is_adult(friend.age)
            if friend.age is not None
            else None
        ),

        "created_at": iso(friend.created_at),

        "updated_at": iso(friend.updated_at)
    }


def serialize_trip_family(link):

    return {
        "id": str(link.id),

        "family": {
            "id": str(link.family.id),

            "name": link.family.name
        },

        "members": [
            serialize_member(item.member)
            for item in link.members
        ],

        "created_at": iso(link.created_at)
    }


def serialize_trip_friend(link):

    return {
        "id": str(link.id),

        "friend": serialize_friend(link.friend),

        "created_at": iso(link.created_at)
    }

# =========================================================
# CREATE FAMILY
# =========================================================

@router.post(
    "/families",
    operation_id="create_family",
    tags=["Authorized API"],
    description="Create a reusable family with at least one member"
)
def create_family(
    request: FamilyRequestModel,
    db: Session = Depends(get_db)
):

    try:

        # =====================================================
        # VALIDATE REQUEST
        # =====================================================

        name, error = validate_name(request.name, "Family name")

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        if not request.members:

            return JSONResponse(
                status_code=400,
                content={
                    "message": (
                        "A family must contain at least one member"
                    )
                }
            )

        members = []

        for member in request.members:

            values, error = validate_member(member)

            if error:

                return JSONResponse(
                    status_code=400,
                    content={
                        "message": error
                    }
                )

            members.append(values)

        # =====================================================
        # CREATE FAMILY
        # =====================================================

        new_family = Family(
            name=name
        )

        db.add(new_family)

        db.flush()

        for values in members:

            db.add(
                FamilyMember(
                    family_id=new_family.id,
                    name=values["name"],
                    age=values["age"],
                    phone=values["phone"]
                )
            )

        db.commit()

        db.refresh(new_family)

        return JSONResponse(
            status_code=201,
            content={
                "message": (
                    "Family created successfully"
                ),
                "data": serialize_family(new_family)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error creating family"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET FAMILIES
# =========================================================

@router.get(
    "/families",
    operation_id="get_families",
    tags=["Authorized API"],
    description="Retrieve the saved family master list"
)
def get_families(
    search: str | None = Query(
        None,
        description="Search families by name"
    ),
    db: Session = Depends(get_db)
):

    try:

        query = db.query(Family)

        if search:

            query = query.filter(
                Family.name.ilike(f"%{search.strip()}%")
            )

        families = query.order_by(
            Family.name.asc()
        ).all()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Families retrieved successfully"
                ),
                "data": [
                    serialize_family(family)
                    for family in families
                ]
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving families"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET FAMILY
# =========================================================

@router.get(
    "/families/{family_id}",
    operation_id="get_family",
    tags=["Authorized API"],
    description="Retrieve a saved family with its members"
)
def get_family(
    family_id: UUID,
    db: Session = Depends(get_db)
):

    try:

        family = get_family_by_id(db, family_id)

        if not family:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Family not found"
                }
            )

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Family retrieved successfully"
                ),
                "data": serialize_family(family)
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving family"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# UPDATE FAMILY
# =========================================================

@router.put(
    "/families/{family_id}",
    operation_id="update_family",
    tags=["Authorized API"],
    description="Update the name of a saved family"
)
def update_family(
    family_id: UUID,
    request: FamilyRequestModel,
    db: Session = Depends(get_db)
):

    try:

        family = get_family_by_id(db, family_id)

        if not family:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Family not found"
                }
            )

        name, error = validate_name(request.name, "Family name")

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        family.name = name

        family.updated_at = datetime.utcnow()

        db.commit()

        db.refresh(family)

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Family updated successfully"
                ),
                "data": serialize_family(family)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error updating family"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# ADD FAMILY MEMBER
# =========================================================

@router.post(
    "/families/{family_id}/members",
    operation_id="add_family_member",
    tags=["Authorized API"],
    description="Add a member to the saved family record"
)
def add_family_member(
    family_id: UUID,
    request: MemberRequestModel,
    db: Session = Depends(get_db)
):

    try:

        family = get_family_by_id(db, family_id)

        if not family:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Family not found"
                }
            )

        values, error = validate_member(request)

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        new_member = FamilyMember(
            family_id=family.id,
            name=values["name"],
            age=values["age"],
            phone=values["phone"]
        )

        db.add(new_member)

        db.commit()

        db.refresh(new_member)

        return JSONResponse(
            status_code=201,
            content={
                "message": (
                    "Member added successfully"
                ),
                "data": serialize_member(new_member)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error adding family member"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# UPDATE FAMILY MEMBER
# =========================================================

@router.put(
    "/families/{family_id}/members/{member_id}",
    operation_id="update_family_member",
    tags=["Authorized API"],
    description="Update a saved family member"
)
def update_family_member(
    family_id: UUID,
    member_id: UUID,
    request: MemberRequestModel,
    db: Session = Depends(get_db)
):

    try:

        member = get_member_by_id(db, family_id, member_id)

        if not member:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Member not found"
                }
            )

        values, error = validate_member(request)

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        member.name = values["name"]

        member.age = values["age"]

        member.phone = values["phone"]

        member.updated_at = datetime.utcnow()

        db.commit()

        db.refresh(member)

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Member updated successfully"
                ),
                "data": serialize_member(member)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error updating family member"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# CREATE FRIEND
# =========================================================

@router.post(
    "/friends",
    operation_id="create_friend",
    tags=["Authorized API"],
    description="Create a reusable friend record"
)
def create_friend(
    request: FriendRequestModel,
    db: Session = Depends(get_db)
):

    try:

        values, error = validate_friend(request)

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        new_friend = Friend(
            name=values["name"],
            age=values["age"],
            phone=values["phone"]
        )

        db.add(new_friend)

        db.commit()

        db.refresh(new_friend)

        return JSONResponse(
            status_code=201,
            content={
                "message": (
                    "Friend created successfully"
                ),
                "data": serialize_friend(new_friend)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error creating friend"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET FRIENDS
# =========================================================

@router.get(
    "/friends",
    operation_id="get_friends",
    tags=["Authorized API"],
    description="Retrieve the saved friends master list"
)
def get_friends(
    search: str | None = Query(
        None,
        description="Search friends by name"
    ),
    db: Session = Depends(get_db)
):

    try:

        query = db.query(Friend)

        if search:

            query = query.filter(
                Friend.name.ilike(f"%{search.strip()}%")
            )

        friends = query.order_by(
            Friend.name.asc()
        ).all()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Friends retrieved successfully"
                ),
                "data": [
                    serialize_friend(friend)
                    for friend in friends
                ]
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving friends"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET FRIEND
# =========================================================

@router.get(
    "/friends/{friend_id}",
    operation_id="get_friend",
    tags=["Authorized API"],
    description="Retrieve a saved friend"
)
def get_friend(
    friend_id: UUID,
    db: Session = Depends(get_db)
):

    try:

        friend = get_friend_by_id(db, friend_id)

        if not friend:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Friend not found"
                }
            )

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Friend retrieved successfully"
                ),
                "data": serialize_friend(friend)
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving friend"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# UPDATE FRIEND
# =========================================================

@router.put(
    "/friends/{friend_id}",
    operation_id="update_friend",
    tags=["Authorized API"],
    description="Update a saved friend record"
)
def update_friend(
    friend_id: UUID,
    request: FriendRequestModel,
    db: Session = Depends(get_db)
):

    try:

        friend = get_friend_by_id(db, friend_id)

        if not friend:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Friend not found"
                }
            )

        values, error = validate_friend(request)

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        friend.name = values["name"]

        friend.age = values["age"]

        friend.phone = values["phone"]

        friend.updated_at = datetime.utcnow()

        db.commit()

        db.refresh(friend)

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Friend updated successfully"
                ),
                "data": serialize_friend(friend)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error updating friend"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# ADD FAMILY TO TRIP
# =========================================================

@router.post(
    "/trips/{trip_id}/families",
    operation_id="add_family_to_trip",
    tags=["Authorized API"],
    description="Add a new or saved family and its members to a Family trip"
)
def add_family_to_trip(
    trip_id: UUID,
    request: FamilyRequestModel,
    db: Session = Depends(get_db)
):

    try:

        # =====================================================
        # VALIDATE TRIP
        # =====================================================

        trip = get_trip_by_id(db, trip_id)

        if not trip:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Trip not found"
                }
            )

        error_response = validate_trip_type(
            trip,
            "FAMILY",
            "Family management"
        )

        if error_response:

            return error_response

        # =====================================================
        # FIND OR CREATE FAMILY
        # =====================================================

        if request.family_id:

            family = get_family_by_id(db, request.family_id)

            if not family:

                return JSONResponse(
                    status_code=404,
                    content={
                        "message": "Family not found"
                    }
                )

        else:

            name, error = validate_name(request.name, "Family name")

            if error:

                return JSONResponse(
                    status_code=400,
                    content={
                        "message": error
                    }
                )

            if not request.members:

                return JSONResponse(
                    status_code=400,
                    content={
                        "message": (
                            "A family must contain at least one member"
                        )
                    }
                )

            for member in request.members:

                _, error = validate_member(member)

                if error:

                    return JSONResponse(
                        status_code=400,
                        content={
                            "message": error
                        }
                    )

            family = Family(
                name=name
            )

            db.add(family)

            db.flush()

            for member in request.members:

                values, _ = validate_member(member)

                db.add(
                    FamilyMember(
                        family_id=family.id,
                        name=values["name"],
                        age=values["age"],
                        phone=values["phone"]
                    )
                )

            db.flush()

        # =====================================================
        # CHECK DUPLICATE ASSOCIATION
        # =====================================================

        existing_link = get_trip_family(db, trip.id, family.id)

        if existing_link:

            return JSONResponse(
                status_code=400,
                content={
                    "message": (
                        "Family is already added to this trip"
                    )
                }
            )

        # =====================================================
        # ASSOCIATE FAMILY AND MEMBERS
        # =====================================================

        link = TripFamily(
            trip_id=trip.id,
            family_id=family.id
        )

        db.add(link)

        db.flush()

        for member in family.members:

            db.add(
                TripFamilyMember(
                    trip_family_id=link.id,
                    member_id=member.id
                )
            )

        db.commit()

        db.refresh(link)

        return JSONResponse(
            status_code=201,
            content={
                "message": (
                    "Family added to trip successfully"
                ),
                "data": serialize_trip_family(link)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error adding family to trip"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET TRIP FAMILIES
# =========================================================

@router.get(
    "/trips/{trip_id}/families",
    operation_id="get_trip_families",
    tags=["Authorized API"],
    description="Retrieve families and their members for a Family trip"
)
def get_trip_families(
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

        error_response = validate_trip_type(
            trip,
            "FAMILY",
            "Family management"
        )

        if error_response:

            return error_response

        links = db.query(TripFamily).filter(
            TripFamily.trip_id == str(trip_id)
        ).order_by(
            TripFamily.created_at.asc()
        ).all()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Trip families retrieved successfully"
                ),
                "data": [
                    serialize_trip_family(link)
                    for link in links
                ]
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving trip families"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# REMOVE FAMILY FROM TRIP
# =========================================================

@router.delete(
    "/trips/{trip_id}/families/{family_id}",
    operation_id="remove_family_from_trip",
    tags=["Authorized API"],
    description="Remove a family association from a trip without deleting the saved family"
)
def remove_family_from_trip(
    trip_id: UUID,
    family_id: UUID,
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

        error_response = validate_trip_type(
            trip,
            "FAMILY",
            "Family management"
        )

        if error_response:

            return error_response

        link = get_trip_family(db, trip_id, family_id)

        if not link:

            return JSONResponse(
                status_code=404,
                content={
                    "message": (
                        "Family is not added to this trip"
                    )
                }
            )

        db.delete(link)

        db.commit()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Family removed from trip successfully"
                )
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error removing family from trip"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# ADD MEMBER TO TRIP FAMILY
# =========================================================

@router.post(
    "/trips/{trip_id}/families/{family_id}/members",
    operation_id="add_member_to_trip_family",
    tags=["Authorized API"],
    description="Add a new or saved member to a family already in a trip"
)
def add_member_to_trip_family(
    trip_id: UUID,
    family_id: UUID,
    request: MemberRequestModel,
    db: Session = Depends(get_db)
):

    try:

        # =====================================================
        # VALIDATE TRIP AND FAMILY LINK
        # =====================================================

        trip = get_trip_by_id(db, trip_id)

        if not trip:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Trip not found"
                }
            )

        error_response = validate_trip_type(
            trip,
            "FAMILY",
            "Family management"
        )

        if error_response:

            return error_response

        link = get_trip_family(db, trip_id, family_id)

        if not link:

            return JSONResponse(
                status_code=404,
                content={
                    "message": (
                        "Family is not added to this trip"
                    )
                }
            )

        # =====================================================
        # FIND OR CREATE MEMBER
        # =====================================================

        if request.member_id:

            member = get_member_by_id(
                db,
                family_id,
                request.member_id
            )

            if not member:

                return JSONResponse(
                    status_code=404,
                    content={
                        "message": "Member not found"
                    }
                )

        else:

            values, error = validate_member(request)

            if error:

                return JSONResponse(
                    status_code=400,
                    content={
                        "message": error
                    }
                )

            member = FamilyMember(
                family_id=link.family_id,
                name=values["name"],
                age=values["age"],
                phone=values["phone"]
            )

            db.add(member)

            db.flush()

        # =====================================================
        # CHECK DUPLICATE ASSOCIATION
        # =====================================================

        existing = get_trip_family_member(
            db,
            link.id,
            member.id
        )

        if existing:

            return JSONResponse(
                status_code=400,
                content={
                    "message": (
                        "Member is already added to this trip"
                    )
                }
            )

        association = TripFamilyMember(
            trip_family_id=link.id,
            member_id=member.id
        )

        db.add(association)

        db.commit()

        return JSONResponse(
            status_code=201,
            content={
                "message": (
                    "Member added to trip successfully"
                ),
                "data": serialize_member(member)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error adding member to trip"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# UPDATE MEMBER IN TRIP FAMILY
# =========================================================

@router.put(
    "/trips/{trip_id}/families/{family_id}/members/{member_id}",
    operation_id="update_member_in_trip",
    tags=["Authorized API"],
    description="Update a family member record from a trip"
)
def update_member_in_trip(
    trip_id: UUID,
    family_id: UUID,
    member_id: UUID,
    request: MemberRequestModel,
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

        error_response = validate_trip_type(
            trip,
            "FAMILY",
            "Family management"
        )

        if error_response:

            return error_response

        link = get_trip_family(db, trip_id, family_id)

        if not link:

            return JSONResponse(
                status_code=404,
                content={
                    "message": (
                        "Family is not added to this trip"
                    )
                }
            )

        member = get_member_by_id(db, family_id, member_id)

        if not member:

            return JSONResponse(
                status_code=404,
                content={
                    "message": "Member not found"
                }
            )

        values, error = validate_member(request)

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        member.name = values["name"]

        member.age = values["age"]

        member.phone = values["phone"]

        member.updated_at = datetime.utcnow()

        db.commit()

        db.refresh(member)

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Member updated successfully"
                ),
                "data": serialize_member(member)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error updating member in trip"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# REMOVE MEMBER FROM TRIP
# =========================================================

@router.delete(
    "/trips/{trip_id}/families/{family_id}/members/{member_id}",
    operation_id="remove_member_from_trip",
    tags=["Authorized API"],
    description="Remove a member association from a trip without deleting the saved member"
)
def remove_member_from_trip(
    trip_id: UUID,
    family_id: UUID,
    member_id: UUID,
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

        error_response = validate_trip_type(
            trip,
            "FAMILY",
            "Family management"
        )

        if error_response:

            return error_response

        link = get_trip_family(db, trip_id, family_id)

        if not link:

            return JSONResponse(
                status_code=404,
                content={
                    "message": (
                        "Family is not added to this trip"
                    )
                }
            )

        association = get_trip_family_member(
            db,
            link.id,
            member_id
        )

        if not association:

            return JSONResponse(
                status_code=404,
                content={
                    "message": (
                        "Member is not added to this trip"
                    )
                }
            )

        db.delete(association)

        db.commit()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Member removed from trip successfully"
                )
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error removing member from trip"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# ADD FRIEND TO TRIP
# =========================================================

@router.post(
    "/trips/{trip_id}/friends",
    operation_id="add_friend_to_trip",
    tags=["Authorized API"],
    description="Add a new or saved friend to a Friends trip"
)
def add_friend_to_trip(
    trip_id: UUID,
    request: FriendRequestModel,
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

        error_response = validate_trip_type(
            trip,
            "FRIENDS",
            "Friend management"
        )

        if error_response:

            return error_response

        # =====================================================
        # FIND OR CREATE FRIEND
        # =====================================================

        if request.friend_id:

            friend = get_friend_by_id(db, request.friend_id)

            if not friend:

                return JSONResponse(
                    status_code=404,
                    content={
                        "message": "Friend not found"
                    }
                )

        else:

            values, error = validate_friend(request)

            if error:

                return JSONResponse(
                    status_code=400,
                    content={
                        "message": error
                    }
                )

            friend = Friend(
                name=values["name"],
                age=values["age"],
                phone=values["phone"]
            )

            db.add(friend)

            db.flush()

        # =====================================================
        # CHECK DUPLICATE ASSOCIATION
        # =====================================================

        existing_link = get_trip_friend(db, trip.id, friend.id)

        if existing_link:

            return JSONResponse(
                status_code=400,
                content={
                    "message": (
                        "Friend is already added to this trip"
                    )
                }
            )

        link = TripFriend(
            trip_id=trip.id,
            friend_id=friend.id
        )

        db.add(link)

        db.commit()

        db.refresh(link)

        return JSONResponse(
            status_code=201,
            content={
                "message": (
                    "Friend added to trip successfully"
                ),
                "data": serialize_trip_friend(link)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error adding friend to trip"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# GET TRIP FRIENDS
# =========================================================

@router.get(
    "/trips/{trip_id}/friends",
    operation_id="get_trip_friends",
    tags=["Authorized API"],
    description="Retrieve friends for a Friends trip"
)
def get_trip_friends(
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

        error_response = validate_trip_type(
            trip,
            "FRIENDS",
            "Friend management"
        )

        if error_response:

            return error_response

        links = db.query(TripFriend).filter(
            TripFriend.trip_id == str(trip_id)
        ).order_by(
            TripFriend.created_at.asc()
        ).all()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Trip friends retrieved successfully"
                ),
                "data": [
                    serialize_trip_friend(link)
                    for link in links
                ]
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving trip friends"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# UPDATE FRIEND IN TRIP
# =========================================================

@router.put(
    "/trips/{trip_id}/friends/{friend_id}",
    operation_id="update_friend_in_trip",
    tags=["Authorized API"],
    description="Update a friend record from a trip"
)
def update_friend_in_trip(
    trip_id: UUID,
    friend_id: UUID,
    request: FriendRequestModel,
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

        error_response = validate_trip_type(
            trip,
            "FRIENDS",
            "Friend management"
        )

        if error_response:

            return error_response

        link = get_trip_friend(db, trip_id, friend_id)

        if not link:

            return JSONResponse(
                status_code=404,
                content={
                    "message": (
                        "Friend is not added to this trip"
                    )
                }
            )

        values, error = validate_friend(request)

        if error:

            return JSONResponse(
                status_code=400,
                content={
                    "message": error
                }
            )

        friend = link.friend

        friend.name = values["name"]

        friend.age = values["age"]

        friend.phone = values["phone"]

        friend.updated_at = datetime.utcnow()

        db.commit()

        db.refresh(link)

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Friend updated successfully"
                ),
                "data": serialize_trip_friend(link)
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error updating friend in trip"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# REMOVE FRIEND FROM TRIP
# =========================================================

@router.delete(
    "/trips/{trip_id}/friends/{friend_id}",
    operation_id="remove_friend_from_trip",
    tags=["Authorized API"],
    description="Remove a friend association from a trip without deleting the saved friend"
)
def remove_friend_from_trip(
    trip_id: UUID,
    friend_id: UUID,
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

        error_response = validate_trip_type(
            trip,
            "FRIENDS",
            "Friend management"
        )

        if error_response:

            return error_response

        link = get_trip_friend(db, trip_id, friend_id)

        if not link:

            return JSONResponse(
                status_code=404,
                content={
                    "message": (
                        "Friend is not added to this trip"
                    )
                }
            )

        db.delete(link)

        db.commit()

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Friend removed from trip successfully"
                )
            }
        )

    except Exception:

        db.rollback()

        logger.exception(
            "Error removing friend from trip"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )

# =========================================================
# PARTICIPANT SUMMARY
# =========================================================

@router.get(
    "/trips/{trip_id}/participants/summary",
    operation_id="get_participant_summary",
    tags=["Authorized API"],
    description="Retrieve the participant summary for a trip"
)
def get_participant_summary(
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
        # FAMILY TRIP SUMMARY
        # =====================================================

        if trip.trip_type == "FAMILY":

            links = db.query(TripFamily).filter(
                TripFamily.trip_id == str(trip_id)
            ).all()

            link_ids = [
                link.id
                for link in links
            ]

            associations = []

            if link_ids:

                associations = db.query(TripFamilyMember).filter(
                    TripFamilyMember.trip_family_id.in_(link_ids)
                ).all()

            ages = [
                item.member.age
                for item in associations
            ]

            data = {
                "trip_type": "FAMILY",
                "families": len(links),
                "participants": len(associations),
                "adults": sum(
                    1 for age in ages
                    if is_adult(age)
                ),
                "children": sum(
                    1 for age in ages
                    if age is not None and not is_adult(age)
                ),
                "unknown": sum(
                    1 for age in ages
                    if age is None
                ),
                "adult_age_threshold": (
                    adult_age_threshold()
                )
            }

        # =====================================================
        # FRIENDS TRIP SUMMARY
        # =====================================================

        else:

            links = db.query(TripFriend).filter(
                TripFriend.trip_id == str(trip_id)
            ).all()

            data = {
                "trip_type": "FRIENDS",
                "friends": len(links),
                "participants": len(links)
            }

        return JSONResponse(
            status_code=200,
            content={
                "message": (
                    "Participant summary retrieved successfully"
                ),
                "data": data
            }
        )

    except Exception:

        logger.exception(
            "Error retrieving participant summary"
        )

        return JSONResponse(
            status_code=500,
            content={
                "message": "Internal Server Error"
            }
        )
