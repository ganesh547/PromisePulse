"""Case lifecycle service — assign, escalate, resolve, closure feedback."""
from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.models import (
    GuestCase, CaseStatusTimeline, CaseAuditLog, GuestClosureFeedback
)
from app.schemas.guest import ClosureFeedbackRequest, ClosureFeedbackResponse
from app.schemas.management import AssignTeamRequest, UpdateStatusRequest, EscalateRequest, ResolveRequest


def generate_case_display_id(db: Session) -> str:
    now = datetime.utcnow()
    year = now.strftime("%Y")
    count = db.query(GuestCase).count() + 1
    return f"PP-{year}-{count:04d}"


def assign_case_team(db: Session, case_id: str, payload: AssignTeamRequest):
    case = _get_case(db, case_id)
    case.assigned_team = payload.team
    if case.status in ["Submitted", "Classified"]:
        case.status = "Assigned"

    _add_timeline(db, case.case_id, f"Assigned to {payload.team}", payload.note)
    _add_audit(db, case.case_id, f"Team assigned: {payload.team}", "Management")

    db.commit()
    return {"status": "ok", "case_id": case.case_id, "assigned_team": payload.team}


def update_case_status(db: Session, case_id: str, payload: UpdateStatusRequest):
    case = _get_case(db, case_id)
    case.status = payload.status

    _add_timeline(db, case.case_id, payload.status, payload.note)
    _add_audit(db, case.case_id, f"Status updated to: {payload.status}", "Management")

    db.commit()
    return {"status": "ok", "case_id": case.case_id, "new_status": payload.status}


def escalate_case_service(db: Session, case_id: str, payload: EscalateRequest):
    case = _get_case(db, case_id)
    case.status = "Escalated"
    case.assigned_team = payload.escalate_to

    _add_timeline(db, case.case_id, "Escalated", payload.reason)
    _add_audit(db, case.case_id, f"Escalated to {payload.escalate_to}: {payload.reason}", "Management")

    db.commit()
    return {"status": "ok", "case_id": case.case_id, "escalated_to": payload.escalate_to}


def resolve_case_service(db: Session, case_id: str, payload: ResolveRequest):
    case = _get_case(db, case_id)
    case.status = "Resolved"
    case.resolved_at = datetime.utcnow()

    _add_timeline(db, case.case_id, "Resolved", payload.resolution_note, visible_to_guest=True)
    _add_audit(db, case.case_id, "Case resolved by management", "Management")

    db.commit()
    return {"status": "ok", "case_id": case.case_id, "resolved_at": str(case.resolved_at)}


def submit_guest_closure_feedback(
    db: Session, case_id: str, payload: ClosureFeedbackRequest
) -> ClosureFeedbackResponse:
    case = _get_case(db, case_id)

    if case.status != "Resolved":
        raise HTTPException(status_code=400, detail="Case must be resolved before closure feedback")

    existing = db.query(GuestClosureFeedback).filter(GuestClosureFeedback.case_id == case.case_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Closure feedback already submitted")

    feedback = GuestClosureFeedback(
        case_id=case.case_id,
        reaction_type=payload.reaction_type,
        comment=payload.comment,
        submitted_at=datetime.utcnow(),
    )
    db.add(feedback)

    if payload.reaction_type == "not_satisfied":
        case.status = "Escalated"
        case.assigned_team = "Duty Manager"
        case.closed_at = None
        _add_timeline(
            db,
            case.case_id,
            "Reopened from guest feedback",
            payload.comment or "Guest was not satisfied with the resolution.",
            visible_to_guest=True,
        )
        _add_audit(db, case.case_id, "Guest feedback reopened and escalated case", "Guest")
    else:
        case.status = "Closed"
        case.closed_at = datetime.utcnow()
        _add_timeline(db, case.case_id, "Closed", f"Guest feedback: {payload.reaction_type}", visible_to_guest=True)
        _add_audit(db, case.case_id, f"Guest submitted closure feedback: {payload.reaction_type}", "Guest")

    db.commit()

    return ClosureFeedbackResponse(
        feedback_id=feedback.feedback_id,
        case_id=case.case_id,
        reaction_type=feedback.reaction_type,
        submitted_at=feedback.submitted_at,
    )


def _get_case(db: Session, case_id: str) -> GuestCase:
    case = db.query(GuestCase).filter(
        (GuestCase.case_id == case_id) | (GuestCase.case_display_id == case_id)
    ).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    return case


def _add_timeline(db: Session, case_id: str, status: str, note: str = None, visible_to_guest: bool = True):
    timeline = CaseStatusTimeline(
        case_id=case_id,
        status=status,
        updated_at=datetime.utcnow(),
        visible_to_guest=visible_to_guest,
        note=note,
    )
    db.add(timeline)


def _add_audit(db: Session, case_id: str, action: str, performed_by: str):
    audit = CaseAuditLog(
        case_id=case_id,
        action=action,
        performed_by=performed_by,
        performed_at=datetime.utcnow(),
    )
    db.add(audit)
