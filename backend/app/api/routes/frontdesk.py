from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List
import uuid
import random

from app.db.session import get_db
from app.models.models import CheckIn, Guest, Room, GuestCase
from app.schemas.management import CheckoutValidationResponse, CheckoutCompleteResponse
from app.schemas.frontdesk import (
    CheckInRequest,
    CheckInResponse,
    GuestLookupResponse,
    ActiveCheckinItem,
)

MEMBERSHIP_TIERS = ["Member", "Silver Elite", "Gold Elite", "Platinum Elite", "Titanium Elite", "Ambassador Elite"]


def generate_uuid():
    return str(uuid.uuid4())


router = APIRouter()


@router.get("/guests/search", response_model=List[GuestLookupResponse])
def search_guests(q: str = "", db: Session = Depends(get_db)):
    """Search guests by name for autocomplete."""
    if not q or len(q) < 2:
        return []
    guests = (
        db.query(Guest)
        .filter(Guest.full_name.ilike(f"%{q}%"))
        .limit(10)
        .all()
    )
    return [
        GuestLookupResponse(
            guest_id=g.guest_id,
            full_name=g.full_name,
            bonvoy_tier=g.loyalty_tier,
            email=g.email,
            mobile_number=g.mobile_number,
        )
        for g in guests
    ]


@router.get("/active-checkins", response_model=List[ActiveCheckinItem])
def get_active_checkins(db: Session = Depends(get_db)):
    """List all currently checked-in guests."""
    checkins = db.query(CheckIn).filter(CheckIn.status == "active").all()
    results = []
    for ci in checkins:
        guest = db.query(Guest).filter(Guest.guest_id == ci.guest_id).first()
        room = db.query(Room).filter(Room.room_id == ci.room_id).first()
        if guest and room:
            results.append(
                ActiveCheckinItem(
                    checkin_id=ci.checkin_id,
                    guest_name=guest.full_name,
                    bonvoy_tier=guest.loyalty_tier,
                    room_number=room.room_number,
                    room_type=room.room_type,
                    checkin_date=ci.checkin_date,
                )
            )
    return results


@router.post("/checkin", response_model=CheckInResponse)
def process_checkin(payload: CheckInRequest, db: Session = Depends(get_db)):
    """Dynamically link a guest to a room (simulates front desk check-in)."""
    room = db.query(Room).filter(Room.room_number == payload.room_number).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    guest = db.query(Guest).filter(Guest.full_name == payload.guest_full_name).first()
    if not guest:
        # New guest — assign a random membership tier
        guest = Guest(
            guest_id=generate_uuid(),
            full_name=payload.guest_full_name,
            loyalty_tier=random.choice(MEMBERSHIP_TIERS),
        )
        db.add(guest)
        db.flush()

    # Check if this guest is already checked in somewhere
    guest_active_checkin = (
        db.query(CheckIn)
        .filter(CheckIn.guest_id == guest.guest_id, CheckIn.status == "active")
        .first()
    )
    if guest_active_checkin:
        existing_room = db.query(Room).filter(Room.room_id == guest_active_checkin.room_id).first()
        raise HTTPException(
            status_code=409,
            detail=f"Guest '{guest.full_name}' is already checked into Room {existing_room.room_number if existing_room else 'unknown'}.",
        )

    # Deactivate any existing active check-in for this room (different guest)
    existing_room_checkin = (
        db.query(CheckIn)
        .filter(CheckIn.room_id == room.room_id, CheckIn.status == "active")
        .first()
    )
    if existing_room_checkin:
        existing_room_checkin.status = "checked_out"
        existing_room_checkin.checkout_date = datetime.utcnow()

    new_checkin = CheckIn(
        checkin_id=generate_uuid(),
        booking_id=payload.booking_id or f"BK-{room.room_number}-{datetime.utcnow().strftime('%Y%m%d%H%M')}",
        room_id=room.room_id,
        guest_id=guest.guest_id,
        checkin_date=payload.checkin_date or datetime.utcnow(),
        checkout_date=payload.checkout_date,
        status="active",
    )
    db.add(new_checkin)
    db.commit()
    db.refresh(new_checkin)

    return CheckInResponse(
        checkin_id=new_checkin.checkin_id,
        room_number=room.room_number,
        guest_full_name=guest.full_name,
        bonvoy_tier=guest.loyalty_tier,
        status=new_checkin.status,
        message=f"Guest {guest.full_name} ({guest.loyalty_tier or 'Member'}) checked into Room {room.room_number} successfully.",
    )


@router.post("/checkout/{checkin_id}")
def process_checkout(checkin_id: str, db: Session = Depends(get_db)):
    """Check out a guest — unlinks room and QR from guest."""
    checkin = db.query(CheckIn).filter(CheckIn.checkin_id == checkin_id).first()
    if not checkin:
        raise HTTPException(status_code=404, detail="Check-in not found")

    if checkin.status != "active":
        raise HTTPException(status_code=400, detail="This check-in is not active")

    checkin.status = "checked_out"
    checkin.checkout_date = datetime.utcnow()
    db.commit()

    guest = db.query(Guest).filter(Guest.guest_id == checkin.guest_id).first()
    room = db.query(Room).filter(Room.room_id == checkin.room_id).first()

    return {
        "success": True,
        "message": f"Guest {guest.full_name if guest else 'Unknown'} checked out from Room {room.room_number if room else 'N/A'}. Room QR is now unlinked.",
    }


@router.get("/checkout-validation/{checkin_id}", response_model=CheckoutValidationResponse)
def validate_checkout(checkin_id: str, db: Session = Depends(get_db)):
    checkin = db.query(CheckIn).filter(CheckIn.checkin_id == checkin_id).first()
    if not checkin:
        raise HTTPException(status_code=404, detail="Check-in not found")

    guest = db.query(Guest).filter(Guest.guest_id == checkin.guest_id).first()
    room = db.query(Room).filter(Room.room_id == checkin.room_id).first()

    open_cases = (
        db.query(GuestCase)
        .filter(
            GuestCase.checkin_id == checkin_id,
            GuestCase.status.notin_(["Closed"]),
        )
        .all()
    )

    has_open = len(open_cases) > 0

    return CheckoutValidationResponse(
        checkin_id=checkin_id,
        guest_name=guest.full_name if guest else "Unknown",
        room_number=room.room_number if room else "N/A",
        has_open_tickets=has_open,
        open_ticket_count=len(open_cases),
        payment_blocked=has_open,
        open_cases=[
            {"case_display_id": c.case_display_id, "status": c.status}
            for c in open_cases
        ],
    )
