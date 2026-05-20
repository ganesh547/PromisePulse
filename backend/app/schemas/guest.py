from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# --- Guest Context ---
class GuestContextResponse(BaseModel):
    guest_name: str
    room_number: str
    room_type: str
    loyalty_tier: Optional[str] = None
    hotel_name: str
    checkin_id: str
    checkin_date: datetime
    checkout_date: Optional[datetime] = None


# --- Message Submission ---
class MessageSubmitRequest(BaseModel):
    room_token: str
    message_text: str


class TaskOut(BaseModel):
    task_id: str
    title: str
    assigned_team: str
    priority: str
    status: str


class TaskBrief(BaseModel):
    title: str
    assigned_team: str
    priority: str


class MessageSubmitResponse(BaseModel):
    message_id: str
    case_id: Optional[str] = None
    case_display_id: Optional[str] = None
    response_type: str  # thank_you | apology | acknowledgement
    message_type: str
    category: Optional[str] = None
    sentiment: Optional[str] = None
    severity: Optional[str] = None
    summary: Optional[str] = None
    assigned_team: Optional[str] = None
    sla_minutes: Optional[int] = None
    sla_due_at: Optional[datetime] = None
    sla_status: Optional[str] = None
    requires_escalation: bool = False
    recovery_suggestions: List[str] = Field(default_factory=list)
    requires_tracking: bool = False
    tasks: List[TaskBrief] = Field(default_factory=list)


# --- Guest Cases ---
class TimelineEntry(BaseModel):
    status: str
    updated_at: datetime
    note: Optional[str] = None


class GuestCaseListItem(BaseModel):
    case_id: str
    case_display_id: str
    status: str
    category: Optional[str] = None
    summary: Optional[str] = None
    assigned_team: Optional[str] = None
    created_at: datetime
    resolved_at: Optional[datetime] = None
    sla_minutes: Optional[int] = None
    sla_due_at: Optional[datetime] = None
    sla_remaining_minutes: Optional[int] = None
    sla_status: Optional[str] = None
    sla_progress_percent: int = 0
    feedback_pending: bool = False
    closure_feedback: Optional[dict] = None


class GuestCaseDetail(BaseModel):
    case_id: str
    case_display_id: str
    status: str
    message_text: str
    message_type: str
    category: Optional[str] = None
    summary: Optional[str] = None
    assigned_team: Optional[str] = None
    created_at: datetime
    resolved_at: Optional[datetime] = None
    sla_minutes: Optional[int] = None
    sla_due_at: Optional[datetime] = None
    sla_remaining_minutes: Optional[int] = None
    sla_status: Optional[str] = None
    sla_progress_percent: int = 0
    feedback_pending: bool = False
    closure_feedback: Optional[dict] = None
    tasks: List[TaskOut] = Field(default_factory=list)
    timeline: List[TimelineEntry] = Field(default_factory=list)


# --- Closure Feedback ---
class ClosureFeedbackRequest(BaseModel):
    reaction_type: str  # satisfied | neutral | not_satisfied
    comment: Optional[str] = None


class ClosureFeedbackResponse(BaseModel):
    feedback_id: str
    case_id: str
    reaction_type: str
    submitted_at: datetime
