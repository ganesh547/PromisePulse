"""Message processing service — receives guest message, classifies via AI, creates case."""
from datetime import datetime
from sqlalchemy.orm import Session

from app.models.models import (
    Room, CheckIn, GuestMessage, AIClassificationResult,
    GuestCase, GuestTask, CaseStatusTimeline, CaseAuditLog,
)
from app.schemas.guest import MessageSubmitResponse
from app.services.ai_service import classify_message
from app.services.case_service import generate_case_display_id


def process_guest_message(db: Session, room_token: str, message_text: str) -> MessageSubmitResponse:
    room = db.query(Room).filter(Room.qr_token == room_token).first()
    if not room:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Invalid room token")

    checkin = (
        db.query(CheckIn)
        .filter(CheckIn.room_id == room.room_id, CheckIn.status == "active")
        .first()
    )
    if not checkin:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="No active check-in")

    # Store the message
    message = GuestMessage(
        checkin_id=checkin.checkin_id,
        message_text=message_text,
        submitted_at=datetime.utcnow(),
        source="qr_web",
    )
    db.add(message)
    db.flush()

    # Classify with AI
    ai_result = classify_message(message_text)

    classification = AIClassificationResult(
        message_id=message.message_id,
        message_type=ai_result["messageType"],
        category=ai_result["category"],
        sentiment=ai_result["sentiment"],
        severity=ai_result["severity"],
        urgency=ai_result["urgency"],
        summary=ai_result["summary"],
        recommended_action=ai_result["recommendedAction"],
        assigned_team=ai_result["assignedTeam"],
        sla_minutes=ai_result["slaMinutes"],
        requires_tracking=ai_result["requiresTracking"],
        requires_escalation=ai_result["requiresEscalation"],
        guest_response_type=ai_result["guestResponseType"],
        tasks_json=ai_result["tasks"],
        classified_at=datetime.utcnow(),
    )
    db.add(classification)
    db.flush()

    case_id = None
    case_display_id = None

    # Determine if we need to create a trackable case
    needs_case = ai_result["requiresTracking"] or ai_result["messageType"] in ["Request", "Complaint", "Concern"]
    # Negative feedback also creates a management action case
    if ai_result["guestResponseType"] == "apology":
        needs_case = True

    if needs_case:
        case_display_id = generate_case_display_id(db)
        case = GuestCase(
            case_display_id=case_display_id,
            message_id=message.message_id,
            checkin_id=checkin.checkin_id,
            status="Submitted",
            priority=ai_result["severity"],
            assigned_team=ai_result["assignedTeam"],
            created_at=datetime.utcnow(),
            guest_visible=True,
        )
        db.add(case)
        db.flush()
        case_id = case.case_id

        # Create timeline entries
        for status_name in ["Submitted", "Classified"]:
            timeline = CaseStatusTimeline(
                case_id=case.case_id,
                status=status_name,
                updated_at=datetime.utcnow(),
                visible_to_guest=True,
            )
            db.add(timeline)

        if ai_result["assignedTeam"]:
            timeline = CaseStatusTimeline(
                case_id=case.case_id,
                status=f"Assigned to {ai_result['assignedTeam']}",
                updated_at=datetime.utcnow(),
                visible_to_guest=True,
            )
            db.add(timeline)
            case.status = "Assigned"

        # Create tasks
        for task_data in ai_result.get("tasks", []):
            task = GuestTask(
                case_id=case.case_id,
                title=task_data["title"],
                assigned_team=task_data["assignedTeam"],
                priority=task_data["priority"],
                status="Pending",
            )
            db.add(task)

        # Audit log
        audit = CaseAuditLog(
            case_id=case.case_id,
            action="Case created from AI classification",
            performed_by="System",
            details={"message_type": ai_result["messageType"], "severity": ai_result["severity"]},
        )
        db.add(audit)

    db.commit()

    return MessageSubmitResponse(
        message_id=message.message_id,
        case_id=case_id,
        case_display_id=case_display_id,
        response_type=ai_result["guestResponseType"],
        message_type=ai_result["messageType"],
        category=ai_result["category"],
        sentiment=ai_result["sentiment"],
        severity=ai_result["severity"],
        summary=ai_result["summary"],
        assigned_team=ai_result["assignedTeam"],
        sla_minutes=ai_result["slaMinutes"],
        requires_tracking=ai_result["requiresTracking"],
        tasks=[
            {"title": t["title"], "assigned_team": t["assignedTeam"], "priority": t["priority"]}
            for t in ai_result.get("tasks", [])
        ],
    )
