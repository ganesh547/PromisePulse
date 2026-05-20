"""AI classification service with mock fallback for offline/hackathon demos."""
import re
from app.core.config import settings
from app.core.constants import CRITICAL_KEYWORDS, ESCALATION_KEYWORDS


def classify_message(message_text: str) -> dict:
    """Classify a guest message. Uses mock classification for hackathon MVP."""
    if settings.AI_MOCK_MODE:
        return mock_classify(message_text)
    else:
        return ollama_classify(message_text)


def mock_classify(text: str) -> dict:
    """Rule-based mock classifier for deterministic demo results."""
    lower = text.lower().strip()

    # Handle greetings, short/ambiguous messages that aren't actionable
    if _is_greeting_or_ambiguous(lower):
        return _build_result(
            message_type="Feedback",
            category="Other",
            sentiment="Neutral",
            severity="Low",
            urgency="Low",
            summary="Guest greeting or general message — no action required",
            recommended_action="No action needed. Guest may send a follow-up message.",
            assigned_team="Guest Relations",
            sla_minutes=0,
            requires_tracking=False,
            requires_escalation=False,
            guest_response_type="thank_you",
            tasks=[],
        )

    # Check for critical keywords
    is_critical = any(kw in lower for kw in CRITICAL_KEYWORDS)
    is_escalation = any(kw in lower for kw in ESCALATION_KEYWORDS)

    # Determine message type and sentiment
    if _is_positive_feedback(lower):
        return _build_result(
            message_type="Feedback",
            category=_detect_category(lower),
            sentiment="Positive",
            severity="Low",
            urgency="Low",
            summary="Positive guest feedback",
            recommended_action="Send thank-you acknowledgement",
            assigned_team="Guest Relations",
            sla_minutes=0,
            requires_tracking=False,
            requires_escalation=False,
            guest_response_type="thank_you",
            tasks=[],
        )

    # Room/service issues should be treated as complaints even when phrased as
    # requests, e.g. "I need the broken AC fixed".
    if _is_complaint(lower):
        category = _detect_category(lower)
        team = _detect_team(lower, category)
        severity = "Critical" if is_critical else ("High" if is_escalation else _detect_severity(lower))
        sentiment = "Angry" if is_critical else ("Frustrated" if is_escalation or severity == "High" else "Negative")

        tasks = [{"title": _generate_task_title(text, team), "assignedTeam": team, "priority": severity}]
        if is_critical:
            tasks.append({"title": "Duty manager follow-up", "assignedTeam": "Duty Manager", "priority": "Critical"})

        return _build_result(
            message_type="Complaint",
            category=category,
            sentiment=sentiment,
            severity=severity,
            urgency="Immediate" if is_critical else ("High" if severity == "High" else "Medium"),
            summary=_generate_summary(text, "Complaint"),
            recommended_action=_generate_action(text, team),
            assigned_team=team,
            sla_minutes=_get_sla(severity),
            requires_tracking=True,
            requires_escalation=is_critical or is_escalation or severity in ["High", "Critical"],
            guest_response_type="acknowledgement",
            tasks=tasks,
        )

    if _is_negative_feedback(lower):
        return _build_result(
            message_type="Complaint",
            category=_detect_category(lower),
            sentiment="Negative",
            severity="Medium",
            urgency="Medium",
            summary="Negative guest feedback — requires management attention",
            recommended_action="Send apology and create improvement action",
            assigned_team="Guest Relations",
            sla_minutes=120,
            requires_tracking=True,
            requires_escalation=False,
            guest_response_type="apology",
            tasks=[{"title": "Follow up on negative feedback", "assignedTeam": "Guest Relations", "priority": "Medium"}],
        )

    if _is_request(lower):
        category = _detect_category(lower)
        team = _detect_team(lower, category)
        severity = "Critical" if is_critical else ("High" if is_escalation else _detect_severity(lower))
        return _build_result(
            message_type="Request",
            category=category,
            sentiment="Neutral",
            severity=severity,
            urgency="High" if severity in ["High", "Critical"] else "Medium",
            summary=_generate_summary(text, "Request"),
            recommended_action=_generate_action(text, team),
            assigned_team=team,
            sla_minutes=_get_sla(severity),
            requires_tracking=True,
            requires_escalation=is_critical or is_escalation,
            guest_response_type="acknowledgement",
            tasks=[{"title": _generate_task_title(text, team), "assignedTeam": team, "priority": severity}],
        )

    # Default: Unclassified / general message — treat as neutral feedback
    return _build_result(
        message_type="Feedback",
        category=_detect_category(lower) or "Other",
        sentiment="Neutral",
        severity="Low",
        urgency="Low",
        summary=f"General guest message: {text[:80]}",
        recommended_action="Review message and respond if needed",
        assigned_team="Guest Relations",
        sla_minutes=480,
        requires_tracking=False,
        requires_escalation=False,
        guest_response_type="acknowledgement",
        tasks=[],
    )


def _is_positive_feedback(text: str) -> bool:
    positive_words = ["excellent", "great", "wonderful", "amazing", "love", "thank", "polite", "impressed", "beautiful", "perfect", "fantastic"]
    has_positive = any(w in text for w in positive_words)
    negative_words = ["not", "don't", "didn't", "wasn't", "problem", "issue", "complaint", "not working", "broken", "dirty", "bad", "poor"]
    has_negative = any(w in text for w in negative_words)
    return has_positive and not has_negative


def _is_negative_feedback(text: str) -> bool:
    feedback_words = ["disappointing", "disappointed", "unsatisfactory", "poor service", "unhappy", "not happy", "bad experience"]
    request_words = ["send", "need", "want", "can i get", "please", "bring"]
    has_feedback = any(w in text for w in feedback_words)
    has_request = any(w in text for w in request_words)
    return has_feedback and not has_request


def _is_request(text: str) -> bool:
    request_indicators = [
        "please send", "can i get", "need", "want", "request", "bring me",
        "could you", "would you", "late checkout", "extra", "please bring",
        "can you send", "need more", "send up",
    ]
    return any(ind in text for ind in request_indicators)


def _is_greeting_or_ambiguous(text: str) -> bool:
    """Detect messages that are too short, greetings, or don't contain actionable content."""
    greetings = ["hi", "hello", "hey", "good morning", "good evening", "good night",
                 "good afternoon", "thanks", "thank you", "ok", "okay", "bye",
                 "how are you", "namaste", "hola"]
    # Exact match or very short
    if text in greetings or len(text) < 5:
        return True
    # Starts with greeting and is short (under 15 chars)
    if any(text.startswith(g) for g in greetings) and len(text) < 15:
        return True
    return False


def _is_complaint(text: str) -> bool:
    """Check if the message has complaint/concern indicators."""
    complaint_words = [
        "not working", "broken", "problem", "issue", "complaint",
        "uncomfortable", "not cooling", "dirty", "stain", "smell",
        "noise", "loud", "disturb", "slow", "cold", "hot", "warm",
        "leak", "damage", "worst", "terrible", "horrible", "awful",
        "unacceptable", "ridiculous", "sick", "pain", "hurt",
        "angry", "frustrated", "annoyed", "waiting", "still",
        "nobody", "no one", "ignored", "rude", "bad", "poor",
        "doesn't work", "can't", "won't", "failed", "missing",
        "no hot water", "no water", "toilet", "shower", "clogged",
        "electricity", "power", "smoke", "unsafe", "allergy",
    ]
    return any(w in text for w in complaint_words)


def _detect_category(text: str) -> str:
    if any(w in text for w in ["towel", "clean", "housekeeping", "bed", "pillow", "sheets", "blanket", "linen", "dust", "dirty"]):
        return "Housekeeping"
    if any(w in text for w in ["ac", "air conditioning", "cooling", "heating", "tv", "remote", "minibar", "fridge", "amenity"]):
        return "In-Room Amenities"
    if any(w in text for w in ["plumbing", "leak", "water", "broken", "maintenance", "repair", "light", "toilet", "shower", "clogged", "electricity", "power"]):
        return "Maintenance"
    if any(w in text for w in ["food", "breakfast", "dinner", "restaurant", "room service", "menu", "lunch", "order"]):
        return "F&B"
    if any(w in text for w in ["bill", "charge", "payment", "invoice", "refund"]):
        return "Billing"
    if any(w in text for w in ["staff", "reception", "front desk", "rude", "service", "key card", "keycard"]):
        return "Staff Service"
    if any(w in text for w in ["noise", "loud", "party", "disturb"]):
        return "Noise"
    if any(w in text for w in ["wifi", "wi-fi", "internet", "connection"]):
        return "Wi-Fi"
    if any(w in text for w in ["smell", "odor", "stink"]):
        return "Housekeeping"
    if any(w in text for w in ["checkout", "late checkout"]):
        return "Staff Service"
    return "Other"


def _detect_team(text: str, category: str) -> str:
    category_team_map = {
        "Housekeeping": "Housekeeping",
        "In-Room Amenities": "Engineering",
        "Maintenance": "Engineering",
        "F&B": "F&B",
        "Billing": "Front Desk",
        "Staff Service": "Front Desk",
        "Noise": "Front Desk",
        "Wi-Fi": "Engineering",
        "Other": "Guest Relations",
    }
    if any(kw in text.lower() for kw in CRITICAL_KEYWORDS):
        return "Duty Manager"
    return category_team_map.get(category, "Guest Relations")


def _detect_severity(text: str) -> str:
    high_words = ["not working", "broken", "urgent", "immediately", "impossible", "unbearable", "no water", "no hot water", "unsafe", "smoke"]
    if any(w in text.lower() for w in high_words):
        return "High"
    medium_words = ["uncomfortable", "inconvenient", "waiting", "slow", "not cooling", "dirty", "leak", "noise", "missing"]
    if any(w in text.lower() for w in medium_words):
        return "Medium"
    return "Low"


def _get_sla(severity: str) -> int:
    sla_map = {"Critical": 15, "High": 30, "Medium": 120, "Low": 480}
    return sla_map.get(severity, 120)


def _generate_summary(text: str, msg_type: str) -> str:
    truncated = text[:80] + "..." if len(text) > 80 else text
    return f"Guest {msg_type.lower()}: {truncated}"


def _generate_action(text: str, team: str) -> str:
    return f"Assign to {team} for immediate attention and resolution"


def _generate_task_title(text: str, team: str) -> str:
    if "towel" in text.lower():
        return "Deliver extra towels to room"
    if "ac" in text.lower() or "cooling" in text.lower() or "air conditioning" in text.lower():
        return "Inspect and fix AC unit"
    if "checkout" in text.lower():
        return "Process late checkout request"
    if "smell" in text.lower():
        return "Inspect room for odor source and deep clean"
    return f"Address guest {text[:30].lower().strip()}..."


def ollama_classify(text: str) -> dict:
    """Call Ollama for AI classification (for production/live demos)."""
    import httpx
    import json

    prompt = f"""You are an AI assistant for a hotel guest experience platform.
Classify the following guest message and return ONLY valid JSON with these fields:
- messageType: "Request" | "Complaint" | "Concern" | "Feedback"
- category: "Housekeeping" | "In-Room Amenities" | "Maintenance" | "F&B" | "Billing" | "Staff Service" | "Noise" | "Wi-Fi" | "Other"
- sentiment: "Positive" | "Neutral" | "Negative" | "Frustrated" | "Angry" | "Worried"
- severity: "Low" | "Medium" | "High" | "Critical"
- urgency: "Low" | "Medium" | "High" | "Immediate"
- summary: short operational summary (1 sentence)
- recommendedAction: what hotel staff should do
- assignedTeam: "Housekeeping" | "Engineering" | "Front Desk" | "Guest Relations" | "F&B" | "Duty Manager"
- slaMinutes: integer (15 for critical, 30 for high, 120 for medium, 480 for low)
- requiresTracking: boolean
- requiresEscalation: boolean
- guestResponseType: "thank_you" | "apology" | "acknowledgement"
- tasks: array of objects with title, assignedTeam, priority

Guest message: "{text}"

Return ONLY the JSON object, no other text."""

    try:
        response = httpx.post(
            f"{settings.OLLAMA_BASE_URL}/api/generate",
            json={"model": settings.OLLAMA_MODEL, "prompt": prompt, "stream": False},
            timeout=30.0,
        )
        result = response.json()
        generated = result.get("response", "")
        # Parse JSON from response
        json_match = re.search(r'\{.*\}', generated, re.DOTALL)
        if json_match:
            return json.loads(json_match.group())
    except Exception:
        pass

    # Fallback to mock if Ollama fails
    return mock_classify(text)


def _build_result(**kwargs) -> dict:
    return {
        "messageType": kwargs["message_type"],
        "category": kwargs["category"],
        "sentiment": kwargs["sentiment"],
        "severity": kwargs["severity"],
        "urgency": kwargs["urgency"],
        "summary": kwargs["summary"],
        "recommendedAction": kwargs["recommended_action"],
        "assignedTeam": kwargs["assigned_team"],
        "slaMinutes": kwargs["sla_minutes"],
        "requiresTracking": kwargs["requires_tracking"],
        "requiresEscalation": kwargs["requires_escalation"],
        "guestResponseType": kwargs["guest_response_type"],
        "tasks": kwargs["tasks"],
    }
