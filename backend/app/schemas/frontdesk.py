from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class CheckInRequest(BaseModel):
    room_number: str
    guest_full_name: str
    booking_id: Optional[str] = None
    checkin_date: Optional[datetime] = None
    checkout_date: Optional[datetime] = None


class CheckInResponse(BaseModel):
    checkin_id: str
    room_number: str
    guest_full_name: str
    status: str
    message: str
