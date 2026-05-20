"""Seed the database with mock hotel, room, guest, and check-in data."""
import uuid
from datetime import datetime, timedelta

from app.db.session import engine, SessionLocal, Base
from app.models.models import (
    Hotel, Room, Guest, CheckIn, HotelTeam, StaffUser
)


def generate_uuid():
    return str(uuid.uuid4())


def seed():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        # Hotel
        hotel_id = generate_uuid()
        hotel = Hotel(
            hotel_id=hotel_id,
            hotel_name="Grand Horizon Hotel & Resort",
            address="123 Marina Drive, Mumbai, Maharashtra 400001",
            timezone="Asia/Kolkata",
        )
        db.add(hotel)

        # Rooms
        rooms_data = [
            {"number": "1205", "floor": "12", "type": "Deluxe Suite", "token": "GH-RM-1205-QR"},
            {"number": "1108", "floor": "11", "type": "Premium Room", "token": "GH-RM-1108-QR"},
            {"number": "1403", "floor": "14", "type": "Executive Suite", "token": "GH-RM-1403-QR"},
            {"number": "1002", "floor": "10", "type": "Standard Room", "token": "GH-RM-1002-QR"},
        ]

        room_objects = {}
        for r in rooms_data:
            room = Room(
                room_id=generate_uuid(),
                hotel_id=hotel_id,
                room_number=r["number"],
                floor=r["floor"],
                room_type=r["type"],
                qr_token=r["token"],
                qr_status="active",
            )
            db.add(room)
            room_objects[r["number"]] = room

        # Guests
        guests_data = [
            {"name": "Rahul Sharma", "mobile": "+91-9876543210", "email": "rahul.sharma@email.com", "tier": "Gold"},
            {"name": "Ananya Iyer", "mobile": "+91-9876543211", "email": "ananya.iyer@email.com", "tier": "Silver"},
            {"name": "Vikram Patel", "mobile": "+91-9876543212", "email": "vikram.patel@email.com", "tier": "Platinum"},
        ]

        guest_objects = {}
        for g in guests_data:
            guest = Guest(
                guest_id=generate_uuid(),
                full_name=g["name"],
                mobile_number=g["mobile"],
                email=g["email"],
                bonvoy_tier=g["tier"],
            )
            db.add(guest)
            guest_objects[g["name"]] = guest

        db.flush()

        # Check-ins (active)
        checkin_map = [
            ("Rahul Sharma", "1205"),
            ("Ananya Iyer", "1108"),
            ("Vikram Patel", "1403"),
        ]

        for guest_name, room_number in checkin_map:
            checkin = CheckIn(
                checkin_id=generate_uuid(),
                booking_id=f"BK-{room_number}-{datetime.now().strftime('%Y%m%d')}",
                room_id=room_objects[room_number].room_id,
                guest_id=guest_objects[guest_name].guest_id,
                checkin_date=datetime.utcnow() - timedelta(days=2),
                checkout_date=datetime.utcnow() + timedelta(days=3),
                status="active",
            )
            db.add(checkin)

        # Hotel Teams
        teams_data = [
            ("Housekeeping", "Room cleaning, towels, amenities restocking"),
            ("Engineering", "AC, plumbing, electrical, maintenance"),
            ("Front Desk", "Check-in/out, billing, general inquiries"),
            ("Guest Relations", "VIP handling, complaints, feedback follow-up"),
            ("F&B", "Restaurant, room service, minibar"),
            ("Duty Manager", "Escalations, critical issues, oversight"),
        ]

        for team_name, desc in teams_data:
            team = HotelTeam(
                team_id=generate_uuid(),
                hotel_id=hotel_id,
                team_name=team_name,
                description=desc,
            )
            db.add(team)

        # Staff Users
        staff_data = [
            ("Priya Mehta", "priya.mehta@grandhorizon.com", "Hotel Manager", "Management"),
            ("Arjun Singh", "arjun.singh@grandhorizon.com", "Duty Manager", "Duty Manager"),
            ("Kavitha R.", "kavitha.r@grandhorizon.com", "Housekeeping Lead", "Housekeeping"),
            ("Deepak Nair", "deepak.nair@grandhorizon.com", "Chief Engineer", "Engineering"),
            ("Sneha Kapoor", "sneha.kapoor@grandhorizon.com", "Front Desk Manager", "Front Desk"),
            ("Ravi Kumar", "ravi.kumar@grandhorizon.com", "Guest Relations Executive", "Guest Relations"),
        ]

        for name, email, role, team in staff_data:
            staff = StaffUser(
                user_id=generate_uuid(),
                hotel_id=hotel_id,
                full_name=name,
                email=email,
                role=role,
                team=team,
                is_active=True,
            )
            db.add(staff)

        db.commit()
        print("Database seeded successfully!")
        print(f"  Hotel: Grand Horizon Hotel & Resort")
        print(f"  Rooms: {len(rooms_data)}")
        print(f"  Guests: {len(guests_data)}")
        print(f"  Active Check-ins: {len(checkin_map)}")
        print(f"  Teams: {len(teams_data)}")
        print(f"  Staff: {len(staff_data)}")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
