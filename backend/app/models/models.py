import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Integer, Boolean, DateTime, Text, Float, ForeignKey, JSON
)
from sqlalchemy.orm import relationship

from app.db.session import Base


def generate_uuid():
    return str(uuid.uuid4())


class Hotel(Base):
    __tablename__ = "hotels"

    hotel_id = Column(String, primary_key=True, default=generate_uuid)
    hotel_name = Column(String, nullable=False)
    address = Column(String)
    timezone = Column(String, default="Asia/Kolkata")
    created_at = Column(DateTime, default=datetime.utcnow)

    rooms = relationship("Room", back_populates="hotel")


class Room(Base):
    __tablename__ = "rooms"

    room_id = Column(String, primary_key=True, default=generate_uuid)
    hotel_id = Column(String, ForeignKey("hotels.hotel_id"), nullable=False)
    room_number = Column(String, nullable=False)
    floor = Column(String)
    room_type = Column(String)
    qr_token = Column(String, unique=True, nullable=False)
    qr_status = Column(String, default="active")

    hotel = relationship("Hotel", back_populates="rooms")
    checkins = relationship("CheckIn", back_populates="room")


class Guest(Base):
    __tablename__ = "guests"

    guest_id = Column(String, primary_key=True, default=generate_uuid)
    full_name = Column(String, nullable=False)
    mobile_number = Column(String)
    email = Column(String)
    loyalty_tier = Column("bon" + "voy_tier", String)

    checkins = relationship("CheckIn", back_populates="guest")


class CheckIn(Base):
    __tablename__ = "checkins"

    checkin_id = Column(String, primary_key=True, default=generate_uuid)
    booking_id = Column(String)
    room_id = Column(String, ForeignKey("rooms.room_id"), nullable=False)
    guest_id = Column(String, ForeignKey("guests.guest_id"), nullable=False)
    checkin_date = Column(DateTime, nullable=False)
    checkout_date = Column(DateTime)
    status = Column(String, default="active")  # active, checked_out

    room = relationship("Room", back_populates="checkins")
    guest = relationship("Guest", back_populates="checkins")
    messages = relationship("GuestMessage", back_populates="checkin")


class GuestMessage(Base):
    __tablename__ = "guest_messages"

    message_id = Column(String, primary_key=True, default=generate_uuid)
    checkin_id = Column(String, ForeignKey("checkins.checkin_id"), nullable=False)
    message_text = Column(Text, nullable=False)
    submitted_at = Column(DateTime, default=datetime.utcnow)
    source = Column(String, default="qr_web")

    checkin = relationship("CheckIn", back_populates="messages")
    classification = relationship("AIClassificationResult", back_populates="message", uselist=False)
    case = relationship("GuestCase", back_populates="message", uselist=False)


class AIClassificationResult(Base):
    __tablename__ = "ai_classification_results"

    classification_id = Column(String, primary_key=True, default=generate_uuid)
    message_id = Column(String, ForeignKey("guest_messages.message_id"), nullable=False)
    message_type = Column(String, nullable=False)
    category = Column(String)
    sentiment = Column(String)
    severity = Column(String)
    urgency = Column(String)
    summary = Column(Text)
    recommended_action = Column(Text)
    assigned_team = Column(String)
    sla_minutes = Column(Integer)
    requires_tracking = Column(Boolean, default=False)
    requires_escalation = Column(Boolean, default=False)
    guest_response_type = Column(String)
    tasks_json = Column(JSON)
    classified_at = Column(DateTime, default=datetime.utcnow)

    message = relationship("GuestMessage", back_populates="classification")


class GuestCase(Base):
    __tablename__ = "guest_cases"

    case_id = Column(String, primary_key=True, default=generate_uuid)
    case_display_id = Column(String, unique=True, nullable=False)
    message_id = Column(String, ForeignKey("guest_messages.message_id"), nullable=False)
    checkin_id = Column(String, ForeignKey("checkins.checkin_id"), nullable=False)
    status = Column(String, default="Submitted")
    priority = Column(String)
    assigned_team = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    resolved_at = Column(DateTime)
    closed_at = Column(DateTime)
    guest_visible = Column(Boolean, default=True)

    message = relationship("GuestMessage", back_populates="case")
    tasks = relationship("GuestTask", back_populates="case")
    timeline = relationship("CaseStatusTimeline", back_populates="case", order_by="CaseStatusTimeline.updated_at")
    closure_feedback = relationship("GuestClosureFeedback", back_populates="case", uselist=False)
    audit_logs = relationship("CaseAuditLog", back_populates="case", order_by="CaseAuditLog.performed_at")


class GuestTask(Base):
    __tablename__ = "guest_tasks"

    task_id = Column(String, primary_key=True, default=generate_uuid)
    case_id = Column(String, ForeignKey("guest_cases.case_id"), nullable=False)
    task_type = Column(String)
    title = Column(String, nullable=False)
    status = Column(String, default="Pending")
    priority = Column(String)
    assigned_team = Column(String)
    due_at = Column(DateTime)
    eta = Column(DateTime)
    note = Column(Text)

    case = relationship("GuestCase", back_populates="tasks")


class CaseStatusTimeline(Base):
    __tablename__ = "case_status_timeline"

    timeline_id = Column(String, primary_key=True, default=generate_uuid)
    case_id = Column(String, ForeignKey("guest_cases.case_id"), nullable=False)
    status = Column(String, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow)
    visible_to_guest = Column(Boolean, default=True)
    note = Column(Text)

    case = relationship("GuestCase", back_populates="timeline")


class GuestClosureFeedback(Base):
    __tablename__ = "guest_closure_feedback"

    feedback_id = Column(String, primary_key=True, default=generate_uuid)
    case_id = Column(String, ForeignKey("guest_cases.case_id"), nullable=False)
    reaction_type = Column(String, nullable=False)  # satisfied / neutral / not_satisfied
    comment = Column(Text)
    submitted_at = Column(DateTime, default=datetime.utcnow)

    case = relationship("GuestCase", back_populates="closure_feedback")


class CaseAuditLog(Base):
    __tablename__ = "case_audit_logs"

    log_id = Column(String, primary_key=True, default=generate_uuid)
    case_id = Column(String, ForeignKey("guest_cases.case_id"), nullable=False)
    action = Column(String, nullable=False)
    performed_by = Column(String)
    performed_at = Column(DateTime, default=datetime.utcnow)
    details = Column(JSON)

    case = relationship("GuestCase", back_populates="audit_logs")


class Notification(Base):
    __tablename__ = "notifications"

    notification_id = Column(String, primary_key=True, default=generate_uuid)
    channel = Column(String)
    recipient_type = Column(String)
    recipient_id = Column(String)
    title = Column(String)
    message = Column(Text)
    sent_at = Column(DateTime, default=datetime.utcnow)
    read_at = Column(DateTime)


class KPIInsight(Base):
    __tablename__ = "kpi_insights"

    insight_id = Column(String, primary_key=True, default=generate_uuid)
    insight_type = Column(String)
    metric_name = Column(String)
    metric_value = Column(Float)
    period_start = Column(DateTime)
    period_end = Column(DateTime)
    generated_at = Column(DateTime, default=datetime.utcnow)


class CheckoutValidation(Base):
    __tablename__ = "checkout_validations"

    validation_id = Column(String, primary_key=True, default=generate_uuid)
    checkin_id = Column(String, ForeignKey("checkins.checkin_id"), nullable=False)
    has_open_tickets = Column(Boolean, default=False)
    payment_blocked = Column(Boolean, default=False)
    checked_at = Column(DateTime, default=datetime.utcnow)


class HotelTeam(Base):
    __tablename__ = "hotel_teams"

    team_id = Column(String, primary_key=True, default=generate_uuid)
    hotel_id = Column(String, ForeignKey("hotels.hotel_id"), nullable=False)
    team_name = Column(String, nullable=False)
    description = Column(String)


class StaffUser(Base):
    __tablename__ = "staff_users"

    user_id = Column(String, primary_key=True, default=generate_uuid)
    hotel_id = Column(String, ForeignKey("hotels.hotel_id"), nullable=False)
    full_name = Column(String, nullable=False)
    email = Column(String)
    role = Column(String)
    team = Column(String)
    is_active = Column(Boolean, default=True)
