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
    bonvoy_tier: Optional[str] = None
    status: str
    message: str


class GuestLookupResponse(BaseModel):
    guest_id: str
    full_name: str
    bonvoy_tier: Optional[str] = None
    email: Optional[str] = None
    mobile_number: Optional[str] = None


class ActiveCheckinItem(BaseModel):
    checkin_id: str
    guest_name: str
    bonvoy_tier: Optional[str] = None
    room_number: str
    room_type: Optional[str] = None
    checkin_date: Optional[datetime] = None
