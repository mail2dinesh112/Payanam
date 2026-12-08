################################################
# Author                : DINESHKUMAR A
# Created Date          : 13th MAY, 2026
# Last Date Modified    : 27th NOV, 2026
# Last Modified By      : DINESHKUMAR A
# Description           : This file is used to define the database models for the API.
################################################

# coding: utf-8

import enum
import uuid
from datetime import datetime
from sqlalchemy import (
    Column,
    String,
    DateTime,
    Date,
    Boolean,
    ForeignKey,
    Enum,
    Integer,
    Numeric,
    Text,
    UniqueConstraint,
    text
)

from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy.sql import expression


Base = declarative_base()


# =========================================================
# TRIP MANAGEMENT MODELS
# =========================================================

class TripType(enum.Enum):

    FAMILY = "FAMILY"

    FRIENDS = "FRIENDS"


class Trip(Base):

    __tablename__ = "trips"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    name = Column(
        String(200),
        nullable=False
    )

    trip_type = Column(
        String(20),
        nullable=False
    )

    starting_location = Column(
        String(200),
        nullable=False
    )

    start_date = Column(
        Date,
        nullable=False
    )

    end_date = Column(
        Date,
        nullable=False
    )

    estimated_budget = Column(
        Numeric(12, 2),
        nullable=True
    )

    description = Column(
        Text,
        nullable=True
    )

    is_archived = Column(
        Boolean,
        default=False,
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    destinations = relationship(
        "Destination",
        back_populates="trip",
        cascade="all, delete-orphan",
        order_by="Destination.display_order"
    )

    family_links = relationship(
        "TripFamily",
        back_populates="trip",
        cascade="all, delete-orphan"
    )

    friend_links = relationship(
        "TripFriend",
        back_populates="trip",
        cascade="all, delete-orphan"
    )

    expenses = relationship(
        "Expense",
        back_populates="trip",
        cascade="all, delete-orphan"
    )

    settlements = relationship(
        "Settlement",
        back_populates="trip",
        cascade="all, delete-orphan"
    )


class Destination(Base):

    __tablename__ = "destinations"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    trip_id = Column(
        UUID(as_uuid=True),
        ForeignKey("trips.id", ondelete="CASCADE"),
        nullable=False
    )

    name = Column(
        String(200),
        nullable=False
    )

    location = Column(
        String(200),
        nullable=True
    )

    maps_link = Column(
        String(500),
        nullable=True
    )

    latitude = Column(
        Numeric(10, 7),
        nullable=True
    )

    longitude = Column(
        Numeric(10, 7),
        nullable=True
    )

    description = Column(
        Text,
        nullable=True
    )

    display_order = Column(
        Integer,
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    trip = relationship(
        "Trip",
        back_populates="destinations"
    )

    places = relationship(
        "SightseeingPlace",
        back_populates="destination",
        cascade="all, delete-orphan",
        order_by="SightseeingPlace.display_order"
    )


class SightseeingPlace(Base):

    __tablename__ = "sightseeing_places"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    destination_id = Column(
        UUID(as_uuid=True),
        ForeignKey("destinations.id", ondelete="CASCADE"),
        nullable=False
    )

    name = Column(
        String(200),
        nullable=False
    )

    location = Column(
        String(200),
        nullable=True
    )

    maps_link = Column(
        String(500),
        nullable=True
    )

    description = Column(
        Text,
        nullable=True
    )

    display_order = Column(
        Integer,
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    destination = relationship(
        "Destination",
        back_populates="places"
    )


# =========================================================
# PARTICIPANT MANAGEMENT MODELS
# =========================================================

class Family(Base):

    __tablename__ = "families"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    name = Column(
        String(200),
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    members = relationship(
        "FamilyMember",
        back_populates="family",
        cascade="all, delete-orphan",
        order_by="FamilyMember.created_at"
    )

    trip_links = relationship(
        "TripFamily",
        back_populates="family",
        cascade="all, delete-orphan"
    )


class FamilyMember(Base):

    __tablename__ = "family_members"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    family_id = Column(
        UUID(as_uuid=True),
        ForeignKey("families.id", ondelete="CASCADE"),
        nullable=False
    )

    name = Column(
        String(200),
        nullable=False
    )

    age = Column(
        Integer,
        nullable=True
    )

    phone = Column(
        String(30),
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    family = relationship(
        "Family",
        back_populates="members"
    )

    trip_links = relationship(
        "TripFamilyMember",
        back_populates="member",
        cascade="all, delete-orphan"
    )


class Friend(Base):

    __tablename__ = "friends"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    name = Column(
        String(200),
        nullable=False
    )

    age = Column(
        Integer,
        nullable=True
    )

    phone = Column(
        String(30),
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    trip_links = relationship(
        "TripFriend",
        back_populates="friend",
        cascade="all, delete-orphan"
    )


class TripFamily(Base):

    __tablename__ = "trip_families"

    __table_args__ = (
        UniqueConstraint(
            "trip_id",
            "family_id",
            name="uq_trip_family"
        ),
    )

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    trip_id = Column(
        UUID(as_uuid=True),
        ForeignKey("trips.id", ondelete="CASCADE"),
        nullable=False
    )

    family_id = Column(
        UUID(as_uuid=True),
        ForeignKey("families.id", ondelete="CASCADE"),
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    trip = relationship(
        "Trip",
        back_populates="family_links"
    )

    family = relationship(
        "Family",
        back_populates="trip_links"
    )

    members = relationship(
        "TripFamilyMember",
        back_populates="trip_family",
        cascade="all, delete-orphan"
    )


class TripFamilyMember(Base):

    __tablename__ = "trip_family_members"

    __table_args__ = (
        UniqueConstraint(
            "trip_family_id",
            "member_id",
            name="uq_trip_family_member"
        ),
    )

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    trip_family_id = Column(
        UUID(as_uuid=True),
        ForeignKey("trip_families.id", ondelete="CASCADE"),
        nullable=False
    )

    member_id = Column(
        UUID(as_uuid=True),
        ForeignKey("family_members.id", ondelete="CASCADE"),
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    trip_family = relationship(
        "TripFamily",
        back_populates="members"
    )

    member = relationship(
        "FamilyMember",
        back_populates="trip_links"
    )


class TripFriend(Base):

    __tablename__ = "trip_friends"

    __table_args__ = (
        UniqueConstraint(
            "trip_id",
            "friend_id",
            name="uq_trip_friend"
        ),
    )

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    trip_id = Column(
        UUID(as_uuid=True),
        ForeignKey("trips.id", ondelete="CASCADE"),
        nullable=False
    )

    friend_id = Column(
        UUID(as_uuid=True),
        ForeignKey("friends.id", ondelete="CASCADE"),
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    trip = relationship(
        "Trip",
        back_populates="friend_links"
    )

    friend = relationship(
        "Friend",
        back_populates="trip_links"
    )


# =========================================================
# EXPENSE MANAGEMENT MODELS
# =========================================================

class Expense(Base):

    __tablename__ = "expenses"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    trip_id = Column(
        UUID(as_uuid=True),
        ForeignKey("trips.id", ondelete="CASCADE"),
        nullable=False
    )

    name = Column(
        String(200),
        nullable=False
    )

    amount = Column(
        Numeric(12, 2),
        nullable=False
    )

    expense_date = Column(
        Date,
        nullable=False
    )

    category = Column(
        String(20),
        nullable=False
    )

    paid_by_member_id = Column(
        UUID(as_uuid=True),
        ForeignKey("family_members.id", ondelete="CASCADE"),
        nullable=True
    )

    paid_by_friend_id = Column(
        UUID(as_uuid=True),
        ForeignKey("friends.id", ondelete="CASCADE"),
        nullable=True
    )

    owner_member_id = Column(
        UUID(as_uuid=True),
        ForeignKey("family_members.id", ondelete="CASCADE"),
        nullable=True
    )

    owner_friend_id = Column(
        UUID(as_uuid=True),
        ForeignKey("friends.id", ondelete="CASCADE"),
        nullable=True
    )

    owner_family_id = Column(
        UUID(as_uuid=True),
        ForeignKey("families.id", ondelete="CASCADE"),
        nullable=True
    )

    split_method = Column(
        String(20),
        nullable=True
    )

    notes = Column(
        Text,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    trip = relationship(
        "Trip",
        back_populates="expenses"
    )

    shares = relationship(
        "ExpenseShare",
        back_populates="expense",
        cascade="all, delete-orphan"
    )


class ExpenseShare(Base):

    __tablename__ = "expense_shares"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    expense_id = Column(
        UUID(as_uuid=True),
        ForeignKey("expenses.id", ondelete="CASCADE"),
        nullable=False
    )

    share_type = Column(
        String(10),
        nullable=False
    )

    family_id = Column(
        UUID(as_uuid=True),
        ForeignKey("families.id", ondelete="CASCADE"),
        nullable=True
    )

    member_id = Column(
        UUID(as_uuid=True),
        ForeignKey("family_members.id", ondelete="CASCADE"),
        nullable=True
    )

    friend_id = Column(
        UUID(as_uuid=True),
        ForeignKey("friends.id", ondelete="CASCADE"),
        nullable=True
    )

    amount = Column(
        Numeric(12, 2),
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    expense = relationship(
        "Expense",
        back_populates="shares"
    )


class Settlement(Base):

    __tablename__ = "settlements"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    trip_id = Column(
        UUID(as_uuid=True),
        ForeignKey("trips.id", ondelete="CASCADE"),
        nullable=False
    )

    from_member_id = Column(
        UUID(as_uuid=True),
        ForeignKey("family_members.id", ondelete="CASCADE"),
        nullable=True
    )

    from_friend_id = Column(
        UUID(as_uuid=True),
        ForeignKey("friends.id", ondelete="CASCADE"),
        nullable=True
    )

    to_member_id = Column(
        UUID(as_uuid=True),
        ForeignKey("family_members.id", ondelete="CASCADE"),
        nullable=True
    )

    to_friend_id = Column(
        UUID(as_uuid=True),
        ForeignKey("friends.id", ondelete="CASCADE"),
        nullable=True
    )

    amount = Column(
        Numeric(12, 2),
        nullable=False
    )

    settlement_date = Column(
        Date,
        nullable=False
    )

    is_confirmed = Column(
        Boolean,
        default=False,
        nullable=False
    )

    notes = Column(
        Text,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    trip = relationship(
        "Trip",
        back_populates="settlements"
    )
