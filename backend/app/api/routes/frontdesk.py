from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.models import CheckIn, Guest, Room, GuestCase
from app.schemas.management import CheckoutValidationResponse, CheckoutCompleteResponse

router = APIRouter()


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
