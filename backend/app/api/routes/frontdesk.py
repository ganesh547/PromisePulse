from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
import uuid

from app.db.session import get_db
from app.models.models import CheckIn, Guest, Room, GuestCase
from app.schemas.management import CheckoutValidationResponse, CheckoutCompleteResponse
from app.schemas.frontdesk import CheckInRequest, CheckInResponse


def generate_uuid():
    return str(uuid.uuid4())


router = APIRouter()


@router.post("/checkin", response_model=CheckInResponse)
def process_checkin(payload: CheckInRequest, db: Session = Depends(get_db)):
    """Dynamically link a guest to a room (simulates front desk check-in)."""
    room = db.query(Room).filter(Room.room_number == payload.room_number).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    guest = db.query(Guest).filter(Guest.full_name == payload.guest_full_name).first()
    if not guest:
        guest = Guest(guest_id=generate_uuid(), full_name=payload.guest_full_name)
        db.add(guest)
        db.flush()

    existing_checkin = (
        db.query(CheckIn)
        .filter(CheckIn.room_id == room.room_id, CheckIn.status == "active")
        .first()
    )
    if existing_checkin:
        existing_checkin.status = "checked_out"
        existing_checkin.checkout_date = datetime.utcnow()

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
        status=new_checkin.status,
        message=f"Guest {guest.full_name} checked into Room {room.room_number} successfully.",
    )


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


@router.post("/checkout/{checkin_id}/complete", response_model=CheckoutCompleteResponse)
def complete_checkout(checkin_id: str, db: Session = Depends(get_db)):
    checkin = db.query(CheckIn).filter(CheckIn.checkin_id == checkin_id).first()
    if not checkin:
        raise HTTPException(status_code=404, detail="Check-in not found")

    open_cases = (
        db.query(GuestCase)
        .filter(
            GuestCase.checkin_id == checkin_id,
            GuestCase.status.notin_(["Closed"]),
        )
        .count()
    )

    if open_cases > 0:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot checkout: {open_cases} open ticket(s) remain. All tickets must be closed.",
        )

    checkin.status = "checked_out"
    db.commit()

    return CheckoutCompleteResponse(
        checkin_id=checkin_id,
        success=True,
        message="Checkout completed. Room-guest link removed.",
    )
