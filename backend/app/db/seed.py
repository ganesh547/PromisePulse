"""Seed the database with mock hotel, room, guest, and check-in data."""
import uuid
from datetime import datetime, timedelta

from app.db.session import engine, SessionLocal, Base
from app.models.models import (
    Hotel, Room, Guest, CheckIn, HotelTeam, StaffUser,
    GuestMessage, AIClassificationResult, GuestCase, GuestTask,
    CaseStatusTimeline, CaseAuditLog,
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

        # Guests (one per membership tier, randomly assigned)
        import random
        tiers = ["Member", "Silver Elite", "Gold Elite", "Platinum Elite", "Titanium Elite", "Ambassador Elite"]
        random.shuffle(tiers)
        guests_data = [
            {"name": "Rahul Sharma", "mobile": "+91-9876543210", "email": "rahul.sharma@email.com", "tier": tiers[0]},
            {"name": "Ananya Iyer", "mobile": "+91-9876543211", "email": "ananya.iyer@email.com", "tier": tiers[1]},
            {"name": "Vikram Patel", "mobile": "+91-9876543212", "email": "vikram.patel@email.com", "tier": tiers[2]},
            {"name": "Meera Joshi", "mobile": "+91-9876543213", "email": "meera.joshi@email.com", "tier": tiers[3]},
            {"name": "Arjun Kapoor", "mobile": "+91-9876543214", "email": "arjun.kapoor@email.com", "tier": tiers[4]},
            {"name": "Priya Malhotra", "mobile": "+91-9876543215", "email": "priya.malhotra@email.com", "tier": tiers[5]},
        ]

        guest_objects = {}
        for g in guests_data:
            guest = Guest(
                guest_id=generate_uuid(),
                full_name=g["name"],
                mobile_number=g["mobile"],
                email=g["email"],
                loyalty_tier=g["tier"],
            )
            db.add(guest)
            guest_objects[g["name"]] = guest

        db.flush()

        # Check-ins (active)
        checkin_objects = {}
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
            checkin_objects[guest_name] = checkin

        db.flush()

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

        db.flush()

        # ===== SAMPLE CASES =====
        now = datetime.utcnow()

        # --- Case 1: In Progress (AC complaint for Rahul in room 1205) ---
        msg1 = GuestMessage(
            message_id=generate_uuid(),
            checkin_id=checkin_objects["Rahul Sharma"].checkin_id,
            message_text="The air conditioning in my room is not cooling properly. It feels warm and uncomfortable.",
            submitted_at=now - timedelta(hours=2, minutes=15),
            source="qr_web",
        )
        db.add(msg1)
        db.flush()

        cls1 = AIClassificationResult(
            classification_id=generate_uuid(),
            message_id=msg1.message_id,
            message_type="Complaint",
            category="In-Room Amenities",
            sentiment="Negative",
            severity="High",
            urgency="High",
            summary="Guest is reporting that the AC in Room 1205 is not cooling effectively, leading to a warm and uncomfortable environment.",
            recommended_action="Assign to Engineering for immediate AC inspection and repair",
            assigned_team="Engineering",
            sla_minutes=150,
            requires_tracking=True,
            requires_escalation=True,
            guest_response_type="acknowledgement",
            tasks_json=[
                {"title": "Engineering inspect AC", "assignedTeam": "Engineering", "priority": "High"},
                {"title": "Duty manager follow-up", "assignedTeam": "Duty Manager", "priority": "High"},
            ],
            classified_at=now - timedelta(hours=2, minutes=14),
        )
        db.add(cls1)
        db.flush()

        case1 = GuestCase(
            case_id=generate_uuid(),
            case_display_id="PP-2024-0519",
            message_id=msg1.message_id,
            checkin_id=checkin_objects["Rahul Sharma"].checkin_id,
            status="In Progress",
            priority="High",
            assigned_team="Engineering",
            created_at=now - timedelta(hours=2, minutes=15),
            guest_visible=True,
        )
        db.add(case1)
        db.flush()

        # Tasks for case 1
        task1a = GuestTask(
            task_id=generate_uuid(), case_id=case1.case_id,
            title="Engineering inspect AC", assigned_team="Engineering",
            priority="High", status="In Progress",
        )
        task1b = GuestTask(
            task_id=generate_uuid(), case_id=case1.case_id,
            title="Duty manager follow-up", assigned_team="Duty Manager",
            priority="High", status="Pending",
        )
        db.add_all([task1a, task1b])

        # Timeline for case 1
        timeline1 = [
            ("Submitted", now - timedelta(hours=2, minutes=15)),
            ("Classified", now - timedelta(hours=2, minutes=14)),
            ("Assigned to Engineering", now - timedelta(hours=2, minutes=12)),
            ("In Progress", now - timedelta(hours=1, minutes=55)),
        ]
        for status, ts in timeline1:
            db.add(CaseStatusTimeline(
                timeline_id=generate_uuid(), case_id=case1.case_id,
                status=status, updated_at=ts, visible_to_guest=True,
            ))

        # Audit log for case 1
        db.add(CaseAuditLog(
            log_id=generate_uuid(), case_id=case1.case_id,
            action="Case created from AI classification",
            performed_by="System", performed_at=now - timedelta(hours=2, minutes=15),
        ))

        # --- Case 2: Resolved (Towels for Rahul in room 1205) ---
        msg2 = GuestMessage(
            message_id=generate_uuid(),
            checkin_id=checkin_objects["Rahul Sharma"].checkin_id,
            message_text="Please send two extra towels to my room.",
            submitted_at=now - timedelta(days=1, hours=5),
            source="qr_web",
        )
        db.add(msg2)
        db.flush()

        cls2 = AIClassificationResult(
            classification_id=generate_uuid(),
            message_id=msg2.message_id,
            message_type="Request",
            category="Housekeeping",
            sentiment="Neutral",
            severity="Low",
            urgency="Medium",
            summary="Extra towels were provided promptly.",
            recommended_action="Deliver extra towels to room 1205",
            assigned_team="Housekeeping",
            sla_minutes=30,
            requires_tracking=True,
            requires_escalation=False,
            guest_response_type="acknowledgement",
            tasks_json=[{"title": "Deliver extra towels to room", "assignedTeam": "Housekeeping", "priority": "Low"}],
            classified_at=now - timedelta(days=1, hours=4, minutes=59),
        )
        db.add(cls2)
        db.flush()

        case2 = GuestCase(
            case_id=generate_uuid(),
            case_display_id="PP-2024-0481",
            message_id=msg2.message_id,
            checkin_id=checkin_objects["Rahul Sharma"].checkin_id,
            status="Resolved",
            priority="Low",
            assigned_team="Housekeeping",
            created_at=now - timedelta(days=1, hours=5),
            resolved_at=now - timedelta(days=1, hours=4, minutes=20),
            guest_visible=True,
        )
        db.add(case2)
        db.flush()

        # Tasks for case 2
        db.add(GuestTask(
            task_id=generate_uuid(), case_id=case2.case_id,
            title="Deliver extra towels to room", assigned_team="Housekeeping",
            priority="Low", status="Completed",
        ))

        # Timeline for case 2
        timeline2 = [
            ("Submitted", now - timedelta(days=1, hours=5)),
            ("Classified", now - timedelta(days=1, hours=4, minutes=59)),
            ("Assigned to Housekeeping", now - timedelta(days=1, hours=4, minutes=58)),
            ("In Progress", now - timedelta(days=1, hours=4, minutes=45)),
            ("Resolved", now - timedelta(days=1, hours=4, minutes=20)),
        ]
        for status, ts in timeline2:
            db.add(CaseStatusTimeline(
                timeline_id=generate_uuid(), case_id=case2.case_id,
                status=status, updated_at=ts, visible_to_guest=True,
            ))

        # --- Case 3: In Progress (Housekeeping for Ananya in room 1108) ---
        msg3 = GuestMessage(
            message_id=generate_uuid(),
            checkin_id=checkin_objects["Ananya Iyer"].checkin_id,
            message_text="The room hasn't been cleaned today and the bed sheets need changing.",
            submitted_at=now - timedelta(hours=3),
            source="qr_web",
        )
        db.add(msg3)
        db.flush()

        cls3 = AIClassificationResult(
            classification_id=generate_uuid(),
            message_id=msg3.message_id,
            message_type="Complaint",
            category="Housekeeping",
            sentiment="Frustrated",
            severity="Medium",
            urgency="High",
            summary="Room 1108 has not been cleaned. Guest requires immediate housekeeping service.",
            recommended_action="Dispatch housekeeping team immediately for room cleaning",
            assigned_team="Housekeeping",
            sla_minutes=60,
            requires_tracking=True,
            requires_escalation=False,
            guest_response_type="acknowledgement",
            tasks_json=[{"title": "Full room cleaning and bed sheet change", "assignedTeam": "Housekeeping", "priority": "Medium"}],
            classified_at=now - timedelta(hours=2, minutes=59),
        )
        db.add(cls3)
        db.flush()

        case3 = GuestCase(
            case_id=generate_uuid(),
            case_display_id="PP-2024-0520",
            message_id=msg3.message_id,
            checkin_id=checkin_objects["Ananya Iyer"].checkin_id,
            status="In Progress",
            priority="Medium",
            assigned_team="Housekeeping",
            created_at=now - timedelta(hours=3),
            guest_visible=True,
        )
        db.add(case3)
        db.flush()

        db.add(GuestTask(
            task_id=generate_uuid(), case_id=case3.case_id,
            title="Full room cleaning and bed sheet change", assigned_team="Housekeeping",
            priority="Medium", status="In Progress",
        ))

        timeline3 = [
            ("Submitted", now - timedelta(hours=3)),
            ("Classified", now - timedelta(hours=2, minutes=59)),
            ("Assigned to Housekeeping", now - timedelta(hours=2, minutes=57)),
            ("In Progress", now - timedelta(hours=2, minutes=30)),
        ]
        for status, ts in timeline3:
            db.add(CaseStatusTimeline(
                timeline_id=generate_uuid(), case_id=case3.case_id,
                status=status, updated_at=ts, visible_to_guest=True,
            ))

        db.commit()
        print("Database seeded successfully!")
        print(f"  Hotel: Grand Horizon Hotel & Resort")
        print(f"  Rooms: {len(rooms_data)}")
        print(f"  Guests: {len(guests_data)}")
        print(f"  Active Check-ins: {len(checkin_map)}")
        print(f"  Teams: {len(teams_data)}")
        print(f"  Staff: {len(staff_data)}")
        print(f"  Sample Cases: 3 (1 In Progress, 1 Resolved, 1 In Progress)")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
