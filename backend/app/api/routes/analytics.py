from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta

from app.db.session import get_db
from app.models.models import GuestCase, GuestClosureFeedback, AIClassificationResult, GuestMessage
from app.schemas.management import AnalyticsOverview, CategoryCount, TrendPoint
from app.services.experience_service import calculate_sla_state

router = APIRouter()


@router.get("/overview", response_model=AnalyticsOverview)
def analytics_overview(db: Session = Depends(get_db)):
    total = db.query(GuestCase).count()
    open_cases = db.query(GuestCase).filter(GuestCase.status.notin_(["Resolved", "Closed"])).count()
    resolved = db.query(GuestCase).filter(GuestCase.status == "Resolved").count()
    closed = db.query(GuestCase).filter(GuestCase.status == "Closed").count()

    satisfied = db.query(GuestClosureFeedback).filter(GuestClosureFeedback.reaction_type == "satisfied").count()
    neutral = db.query(GuestClosureFeedback).filter(GuestClosureFeedback.reaction_type == "neutral").count()
    not_satisfied = db.query(GuestClosureFeedback).filter(GuestClosureFeedback.reaction_type == "not_satisfied").count()

    month_start = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    tickets_this_month = db.query(GuestCase).filter(
        GuestCase.closed_at >= month_start
    ).count()

    completed_cases = db.query(GuestCase).filter(
        GuestCase.resolved_at.isnot(None)
    ).all()
    cases_with_sla = [
        (case, case.message.classification if case.message else None)
        for case in completed_cases
        if case.message and case.message.classification and case.message.classification.sla_minutes
    ]
    met_sla_count = sum(
        1 for case, classification in cases_with_sla
        if calculate_sla_state(case, classification)["sla_status"] == "met"
    )
    sla_compliance = round((met_sla_count / len(cases_with_sla)) * 100, 1) if cases_with_sla else 100.0
    resolution_minutes = [
        (case.resolved_at - case.created_at).total_seconds() / 60
        for case in completed_cases
        if case.resolved_at and case.created_at
    ]
    avg_resolution = round(sum(resolution_minutes) / len(resolution_minutes), 1) if resolution_minutes else 0.0

    return AnalyticsOverview(
        total_cases=total,
        open_cases=open_cases,
        resolved_cases=resolved,
        closed_cases=closed,
        satisfied_count=satisfied,
        neutral_count=neutral,
        not_satisfied_count=not_satisfied,
        sla_compliance_percent=sla_compliance,
        avg_resolution_minutes=avg_resolution,
        tickets_closed_this_month=tickets_this_month,
    )


@router.get("/categories", response_model=list[CategoryCount])
def analytics_categories(db: Session = Depends(get_db)):
    results = (
        db.query(AIClassificationResult.category, func.count(AIClassificationResult.classification_id))
        .group_by(AIClassificationResult.category)
        .all()
    )
    return [CategoryCount(category=cat or "Unknown", count=cnt) for cat, cnt in results]


@router.get("/trends", response_model=list[TrendPoint])
def analytics_trends(db: Session = Depends(get_db)):
    # Return last 7 days trend
    trends = []
    for i in range(6, -1, -1):
        day = datetime.utcnow() - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        count = db.query(GuestCase).filter(
            GuestCase.created_at >= day_start,
            GuestCase.created_at < day_end,
        ).count()
        trends.append(TrendPoint(date=day_start.strftime("%Y-%m-%d"), count=count))
    return trends
