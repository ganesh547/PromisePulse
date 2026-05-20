"""Guest experience helpers for SLA state and service recovery guidance."""
from datetime import datetime, timedelta
from typing import Optional


OPEN_STATUSES = {"Submitted", "Classified", "Assigned", "In Progress", "Escalated"}


def calculate_sla_state(case, classification) -> dict:
    """Return computed SLA metadata without persisting extra columns."""
    sla_minutes = getattr(classification, "sla_minutes", None) if classification else None
    if not sla_minutes or not case.created_at:
        return {
            "sla_due_at": None,
            "sla_remaining_minutes": None,
            "sla_status": "not_applicable",
            "sla_progress_percent": 0,
        }

    due_at = case.created_at + timedelta(minutes=sla_minutes)
    finished_at = case.resolved_at or case.closed_at
    comparison_time = finished_at or datetime.utcnow()
    elapsed_minutes = max((comparison_time - case.created_at).total_seconds() / 60, 0)
    remaining_minutes: Optional[int] = round((due_at - datetime.utcnow()).total_seconds() / 60)
    progress_percent = min(round((elapsed_minutes / sla_minutes) * 100), 100)

    if finished_at:
        status = "met" if finished_at <= due_at else "missed"
        remaining_minutes = 0
    elif case.status not in OPEN_STATUSES:
        status = "not_applicable"
    elif datetime.utcnow() > due_at:
        status = "breached"
    elif progress_percent >= 80:
        status = "warning"
    else:
        status = "on_track"

    return {
        "sla_due_at": due_at,
        "sla_remaining_minutes": remaining_minutes,
        "sla_status": status,
        "sla_progress_percent": progress_percent,
    }


def build_recovery_suggestions(classification, guest=None) -> list[str]:
    if not classification:
        return []

    severity = classification.severity or "Medium"
    category = classification.category or "Other"
    sentiment = classification.sentiment or "Neutral"
    loyalty_tier = (getattr(guest, "loyalty_tier", "") or "").lower()

    suggestions: list[str] = []

    if severity in {"High", "Critical"} or sentiment in {"Angry", "Frustrated"}:
        suggestions.append("Duty manager should personally acknowledge the issue within the SLA window.")

    category_suggestions = {
        "Housekeeping": "Offer immediate room refresh, replacement linens, and a supervisor quality check.",
        "In-Room Amenities": "Send Engineering for inspection and offer a room move if comfort is affected.",
        "Maintenance": "Dispatch Engineering urgently and keep the guest updated until the fix is verified.",
        "F&B": "Prioritize the order remake or correction and consider a complimentary item.",
        "Billing": "Have Front Desk review charges and explain the resolution clearly before checkout.",
        "Staff Service": "Assign Guest Relations to apologize and capture staff coaching notes.",
        "Noise": "Investigate the source, offer a quiet-room move, and follow up after 20 minutes.",
        "Wi-Fi": "Send Engineering with backup access details or a hotspot option if available.",
    }
    suggestions.append(category_suggestions.get(category, "Guest Relations should follow up and confirm the guest is satisfied."))

    if severity == "Critical":
        suggestions.append("Offer a tangible recovery gesture such as room change, late checkout, or loyalty points.")
    elif severity == "High":
        suggestions.append("Consider a goodwill gesture if resolution takes longer than the promised SLA.")

    if loyalty_tier in {"gold", "platinum"}:
        suggestions.append(f"Flag as {guest.loyalty_tier} guest recovery and notify senior guest relations.")

    return suggestions[:4]


def escalation_reason(classification) -> Optional[str]:
    if not classification or not classification.requires_escalation:
        return None

    if classification.severity == "Critical":
        return "Critical severity detected by AI classification."
    if classification.severity == "High":
        return "High severity issue requires manager visibility."
    if classification.sentiment in {"Angry", "Frustrated"}:
        return f"{classification.sentiment} guest sentiment requires proactive recovery."
    return "AI classification marked this case for escalation."
