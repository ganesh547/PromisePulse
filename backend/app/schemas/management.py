from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class ManagementCaseListItem(BaseModel):
    case_id: str
    case_display_id: str
    room_number: str
    guest_name: str
    message_type: str
    category: Optional[str] = None
    sentiment: Optional[str] = None
    severity: Optional[str] = None
    sla_minutes: Optional[int] = None
    sla_due_at: Optional[datetime] = None
    sla_remaining_minutes: Optional[int] = None
    sla_status: Optional[str] = None
    sla_progress_percent: int = 0
    requires_escalation: bool = False
    assigned_team: Optional[str] = None
    status: str
    created_at: datetime


class TaskDetail(BaseModel):
    task_id: str
    title: str
    assigned_team: str
    priority: str
    status: str
    due_at: Optional[datetime] = None


class TimelineDetail(BaseModel):
    status: str
    updated_at: datetime
    note: Optional[str] = None
    visible_to_guest: bool = True


class ManagementCaseDetail(BaseModel):
    case_id: str
    case_display_id: str
    room_number: str
    guest_name: str
    loyalty_tier: Optional[str] = None
    message_text: str
    message_type: str
    category: Optional[str] = None
    sentiment: Optional[str] = None
    severity: Optional[str] = None
    urgency: Optional[str] = None
    summary: Optional[str] = None
    recommended_action: Optional[str] = None
    recovery_suggestions: List[str] = Field(default_factory=list)
    requires_escalation: bool = False
    escalation_reason: Optional[str] = None
    assigned_team: Optional[str] = None
    sla_minutes: Optional[int] = None
    sla_due_at: Optional[datetime] = None
    sla_remaining_minutes: Optional[int] = None
    sla_status: Optional[str] = None
    sla_progress_percent: int = 0
    status: str
    created_at: datetime
    resolved_at: Optional[datetime] = None
    closed_at: Optional[datetime] = None
    tasks: List[TaskDetail] = Field(default_factory=list)
    timeline: List[TimelineDetail] = Field(default_factory=list)
    closure_feedback: Optional[dict] = None


class AssignTeamRequest(BaseModel):
    team: str
    note: Optional[str] = None


class UpdateStatusRequest(BaseModel):
    status: str
    note: Optional[str] = None


class EscalateRequest(BaseModel):
    reason: str
    escalate_to: Optional[str] = "Duty Manager"


class ResolveRequest(BaseModel):
    resolution_note: Optional[str] = None


# --- Analytics ---
class AnalyticsOverview(BaseModel):
    total_cases: int
    open_cases: int
    resolved_cases: int
    closed_cases: int
    satisfied_count: int
    neutral_count: int
    not_satisfied_count: int
    sla_compliance_percent: float
    avg_resolution_minutes: float
    tickets_closed_this_month: int


class CategoryCount(BaseModel):
    category: str
    count: int


class TrendPoint(BaseModel):
    date: str
    count: int


# --- Checkout ---
class CheckoutValidationResponse(BaseModel):
    checkin_id: str
    guest_name: str
    room_number: str
    has_open_tickets: bool
    open_ticket_count: int
    payment_blocked: bool
    open_cases: List[dict] = Field(default_factory=list)


class CheckoutCompleteResponse(BaseModel):
    checkin_id: str
    success: bool
    message: str
