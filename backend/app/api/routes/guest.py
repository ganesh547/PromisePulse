from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.models import Room, CheckIn, Guest, GuestCase
from app.schemas.guest import (
    GuestContextResponse,
    MessageSubmitRequest,
    MessageSubmitResponse,
    GuestCaseListItem,
    GuestCaseDetail,
    ClosureFeedbackRequest,
    ClosureFeedbackResponse,
    TimelineEntry,
    TaskOut,
)
from app.services.experience_service import calculate_sla_state

router = APIRouter()


@router.get("/context/{room_token}", response_model=GuestContextResponse)
def get_guest_context(room_token: str, db: Session = Depends(get_db)):
    room = db.query(Room).filter(Room.qr_token == room_token).first()
    if not room:
        raise HTTPException(status_code=404, detail="Invalid room token")

    checkin = (
        db.query(CheckIn)
        .filter(CheckIn.room_id == room.room_id, CheckIn.status == "active")
        .first()
    )
    if not checkin:
        raise HTTPException(status_code=404, detail="No active check-in for this room")

    guest = db.query(Guest).filter(Guest.guest_id == checkin.guest_id).first()

    return GuestContextResponse(
        guest_name=guest.full_name,
        room_number=room.room_number,
        room_type=room.room_type,
        loyalty_tier=guest.loyalty_tier,
        hotel_name=room.hotel.hotel_name,
        checkin_id=checkin.checkin_id,
        checkin_date=checkin.checkin_date,
        checkout_date=checkin.checkout_date,
    )


@router.post("/messages", response_model=MessageSubmitResponse)
def submit_message(payload: MessageSubmitRequest, db: Session = Depends(get_db)):
    from app.services.message_service import process_guest_message
    return process_guest_message(db, payload.room_token, payload.message_text)


@router.get("/cases/active", response_model=list[GuestCaseListItem])
def get_active_cases(checkin_id: str, db: Session = Depends(get_db)):
    cases = (
        db.query(GuestCase)
        .filter(
            GuestCase.checkin_id == checkin_id,
            GuestCase.guest_visible == True,
        )
        .order_by(GuestCase.created_at.desc())
        .all()
    )

    result = []
    for c in cases:
        classification = c.message.classification if c.message else None
        sla_state = calculate_sla_state(c, classification)
        closure_feedback = _closure_feedback_payload(c)
        result.append(GuestCaseListItem(
            case_id=c.case_id,
            case_display_id=c.case_display_id,
            status=c.status,
            category=classification.category if classification else None,
            summary=classification.summary if classification else None,
            assigned_team=c.assigned_team,
            created_at=c.created_at,
            resolved_at=c.resolved_at,
            sla_minutes=classification.sla_minutes if classification else None,
            sla_due_at=sla_state["sla_due_at"],
            sla_remaining_minutes=sla_state["sla_remaining_minutes"],
            sla_status=sla_state["sla_status"],
            sla_progress_percent=sla_state["sla_progress_percent"],
            feedback_pending=c.status == "Resolved" and c.closure_feedback is None,
            closure_feedback=closure_feedback,
        ))

    return result


@router.get("/cases/{case_id}", response_model=GuestCaseDetail)
def get_case_detail(case_id: str, db: Session = Depends(get_db)):
    case = db.query(GuestCase).filter(
        (GuestCase.case_id == case_id) | (GuestCase.case_display_id == case_id)
    ).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")

    classification = case.message.classification if case.message else None
    sla_state = calculate_sla_state(case, classification)
    closure_feedback = _closure_feedback_payload(case)

    return GuestCaseDetail(
        case_id=case.case_id,
        case_display_id=case.case_display_id,
        status=case.status,
        message_text=case.message.message_text,
        message_type=classification.message_type if classification else "Unknown",
        category=classification.category if classification else None,
        summary=classification.summary if classification else None,
        assigned_team=case.assigned_team,
        created_at=case.created_at,
        resolved_at=case.resolved_at,
        sla_minutes=classification.sla_minutes if classification else None,
        sla_due_at=sla_state["sla_due_at"],
        sla_remaining_minutes=sla_state["sla_remaining_minutes"],
        sla_status=sla_state["sla_status"],
        sla_progress_percent=sla_state["sla_progress_percent"],
        feedback_pending=case.status == "Resolved" and case.closure_feedback is None,
        closure_feedback=closure_feedback,
        tasks=[
            TaskOut(
                task_id=t.task_id,
                title=t.title,
                assigned_team=t.assigned_team or "",
                priority=t.priority or "Medium",
                status=t.status,
            )
            for t in case.tasks
        ],
        timeline=[
            TimelineEntry(
                status=tl.status,
                updated_at=tl.updated_at,
                note=tl.note,
            )
            for tl in case.timeline
            if tl.visible_to_guest
        ],
    )


@router.post("/cases/{case_id}/closure-feedback", response_model=ClosureFeedbackResponse)
def submit_closure_feedback(
    case_id: str,
    payload: ClosureFeedbackRequest,
    db: Session = Depends(get_db),
):
    from app.services.case_service import submit_guest_closure_feedback
    return submit_guest_closure_feedback(db, case_id, payload)


def _closure_feedback_payload(case: GuestCase):
    if not case.closure_feedback:
        return None
    return {
        "reaction_type": case.closure_feedback.reaction_type,
        "comment": case.closure_feedback.comment,
        "submitted_at": case.closure_feedback.submitted_at,
    }
