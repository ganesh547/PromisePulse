from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.db.session import get_db
from app.models.models import GuestCase, GuestMessage, AIClassificationResult, CheckIn, Guest, Room
from app.schemas.management import (
    ManagementCaseListItem,
    ManagementCaseDetail,
    AssignTeamRequest,
    UpdateStatusRequest,
    EscalateRequest,
    ResolveRequest,
    TaskDetail,
    TimelineDetail,
)
from app.services.experience_service import (
    build_recovery_suggestions,
    calculate_sla_state,
    escalation_reason,
)

router = APIRouter()


@router.get("/cases", response_model=list[ManagementCaseListItem])
def list_cases(
    status: Optional[str] = None,
    team: Optional[str] = None,
    severity: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(GuestCase).order_by(GuestCase.created_at.desc())

    if status:
        query = query.filter(GuestCase.status == status)
    if team:
        query = query.filter(GuestCase.assigned_team == team)

    cases = query.all()
    result = []

    for c in cases:
        msg = c.message
        classification = msg.classification if msg else None
        checkin = db.query(CheckIn).filter(CheckIn.checkin_id == c.checkin_id).first()
        guest = db.query(Guest).filter(Guest.guest_id == checkin.guest_id).first() if checkin else None
        room = db.query(Room).filter(Room.room_id == checkin.room_id).first() if checkin else None
        sla_state = calculate_sla_state(c, classification)

        if severity and classification and classification.severity != severity:
            continue

        result.append(ManagementCaseListItem(
            case_id=c.case_id,
            case_display_id=c.case_display_id,
            room_number=room.room_number if room else "N/A",
            guest_name=guest.full_name if guest else "Unknown",
            message_type=classification.message_type if classification else "Unknown",
            category=classification.category if classification else None,
            sentiment=classification.sentiment if classification else None,
            severity=classification.severity if classification else None,
            sla_minutes=classification.sla_minutes if classification else None,
            sla_due_at=sla_state["sla_due_at"],
            sla_remaining_minutes=sla_state["sla_remaining_minutes"],
            sla_status=sla_state["sla_status"],
            sla_progress_percent=sla_state["sla_progress_percent"],
            requires_escalation=classification.requires_escalation if classification else False,
            assigned_team=c.assigned_team,
            status=c.status,
            created_at=c.created_at,
        ))

    return result


@router.get("/cases/{case_id}", response_model=ManagementCaseDetail)
def get_case_detail(case_id: str, db: Session = Depends(get_db)):
    case = db.query(GuestCase).filter(
        (GuestCase.case_id == case_id) | (GuestCase.case_display_id == case_id)
    ).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")

    msg = case.message
    classification = msg.classification if msg else None
    checkin = db.query(CheckIn).filter(CheckIn.checkin_id == case.checkin_id).first()
    guest = db.query(Guest).filter(Guest.guest_id == checkin.guest_id).first() if checkin else None
    room = db.query(Room).filter(Room.room_id == checkin.room_id).first() if checkin else None
    sla_state = calculate_sla_state(case, classification)

    closure = None
    if case.closure_feedback:
        closure = {
            "reaction_type": case.closure_feedback.reaction_type,
            "comment": case.closure_feedback.comment,
            "submitted_at": str(case.closure_feedback.submitted_at),
        }

    return ManagementCaseDetail(
        case_id=case.case_id,
        case_display_id=case.case_display_id,
        room_number=room.room_number if room else "N/A",
        guest_name=guest.full_name if guest else "Unknown",
        loyalty_tier=guest.loyalty_tier if guest else None,
        message_text=msg.message_text if msg else "",
        message_type=classification.message_type if classification else "Unknown",
        category=classification.category if classification else None,
        sentiment=classification.sentiment if classification else None,
        severity=classification.severity if classification else None,
        urgency=classification.urgency if classification else None,
        summary=classification.summary if classification else None,
        recommended_action=classification.recommended_action if classification else None,
        recovery_suggestions=build_recovery_suggestions(classification, guest),
        requires_escalation=classification.requires_escalation if classification else False,
        escalation_reason=escalation_reason(classification),
        assigned_team=case.assigned_team,
        sla_minutes=classification.sla_minutes if classification else None,
        sla_due_at=sla_state["sla_due_at"],
        sla_remaining_minutes=sla_state["sla_remaining_minutes"],
        sla_status=sla_state["sla_status"],
        sla_progress_percent=sla_state["sla_progress_percent"],
        status=case.status,
        created_at=case.created_at,
        resolved_at=case.resolved_at,
        closed_at=case.closed_at,
        tasks=[
            TaskDetail(
                task_id=t.task_id,
                title=t.title,
                assigned_team=t.assigned_team or "",
                priority=t.priority or "Medium",
                status=t.status,
                due_at=t.due_at,
            )
            for t in case.tasks
        ],
        timeline=[
            TimelineDetail(
                status=tl.status,
                updated_at=tl.updated_at,
                note=tl.note,
                visible_to_guest=tl.visible_to_guest,
            )
            for tl in case.timeline
        ],
        closure_feedback=closure,
    )


@router.patch("/cases/{case_id}/assign")
def assign_team(case_id: str, payload: AssignTeamRequest, db: Session = Depends(get_db)):
    from app.services.case_service import assign_case_team
    return assign_case_team(db, case_id, payload)


@router.patch("/cases/{case_id}/status")
def update_status(case_id: str, payload: UpdateStatusRequest, db: Session = Depends(get_db)):
    from app.services.case_service import update_case_status
    return update_case_status(db, case_id, payload)


@router.patch("/cases/{case_id}/escalate")
def escalate_case(case_id: str, payload: EscalateRequest, db: Session = Depends(get_db)):
    from app.services.case_service import escalate_case_service
    return escalate_case_service(db, case_id, payload)


@router.patch("/cases/{case_id}/resolve")
def resolve_case(case_id: str, payload: ResolveRequest, db: Session = Depends(get_db)):
    from app.services.case_service import resolve_case_service
    return resolve_case_service(db, case_id, payload)
