"""
AI classification service with multiple provider support.

Providers:
  - mock:      Rule-based classifier (offline demos, no external deps)
  - lmstudio:  LM Studio local server (OpenAI-compatible API at localhost:1234)
  - openai:    OpenAI API (GPT-4o-mini, GPT-4o, etc.)
  - bedrock:   AWS Bedrock (Claude, Llama, Mistral via boto3)
"""
import re
import json
import logging
from app.core.config import settings
from app.core.constants import CRITICAL_KEYWORDS, ESCALATION_KEYWORDS

logger = logging.getLogger(__name__)

CLASSIFICATION_PROMPT = """You are an AI assistant for a hotel guest experience platform called PromisePulse.
Classify the following guest message and return ONLY valid JSON with these exact fields:
- messageType: "Request" | "Complaint" | "Concern" | "Feedback"
- category: "Housekeeping" | "In-Room Amenities" | "Maintenance" | "F&B" | "Kitchen Service" | "Billing" | "Staff Service" | "Noise" | "Wi-Fi" | "Other"
- sentiment: "Positive" | "Neutral" | "Negative" | "Frustrated" | "Angry" | "Worried"
- severity: "Low" | "Medium" | "High" | "Critical"
- urgency: "Low" | "Medium" | "High" | "Immediate"
- summary: short operational summary (1 sentence)
- recommendedAction: what hotel staff should do (1 sentence)
- assignedTeam: "Housekeeping" | "Engineering" | "Front Desk" | "Guest Relations" | "F&B" | "Kitchen" | "Duty Manager"
- slaMinutes: integer based on category and severity:
    * Housekeeping: 30 mins
    * In-Room Amenities: 15 mins
    * Wi-Fi: 15 mins
    * Staff Service: 15 mins
    * Maintenance: 120 mins (2 hrs)
    * Kitchen Service / F&B: 120 mins (2 hrs)
    * Low criticality (any category): 180 mins
    * Critical severity: 15 mins (override)
    * High severity: 30 mins (override)
- requiresTracking: boolean
- requiresEscalation: boolean
- guestResponseType: "thank_you" | "apology" | "acknowledgement"
    * Use "apology" if the guest is using profanity, slang, curses, or is clearly very upset/angry
    * Use "thank_you" for positive feedback
    * Use "acknowledgement" for neutral requests and complaints
- tasks: array of objects with fields: title (string), assignedTeam (string), priority (string)

IMPORTANT: If the guest message contains profanity, slang, abusive language, or curses:
- Set sentiment to "Angry" or "Frustrated"
- Set guestResponseType to "apology" (we sincerely apologize for their experience)
- Set requiresEscalation to true
- Severity should be at least "High"

Guest message: "{message}"

Return ONLY the JSON object. No markdown, no explanation, no additional text."""


def classify_message(message_text: str) -> dict:
    """Classify a guest message using the configured AI provider."""
    provider = settings.AI_PROVIDER.lower()

    # Legacy backward compat
    if settings.AI_MOCK_MODE and provider not in ("lmstudio", "openai", "bedrock"):
        provider = "mock"

    dispatch = {
        "mock": _classify_mock,
        "lmstudio": _classify_lmstudio,
        "openai": _classify_openai,
        "bedrock": _classify_bedrock,
    }

    classify_fn = dispatch.get(provider, _classify_mock)

    try:
        result = classify_fn(message_text)
        if result and "messageType" in result:
            return result
    except Exception as e:
        logger.error(f"AI provider '{provider}' failed: {e}. Falling back to mock.")

    return _classify_mock(message_text)


# ---------------------------------------------------------------------------
# Provider: LM Studio (OpenAI-compatible local server)
# ---------------------------------------------------------------------------
def _classify_lmstudio(text: str) -> dict:
    """Call LM Studio's OpenAI-compatible endpoint."""
    import httpx

    response = httpx.post(
        f"{settings.LMSTUDIO_BASE_URL}/chat/completions",
        json={
            "model": settings.LMSTUDIO_MODEL,
            "messages": [
                {"role": "system", "content": "You are a hotel guest message classifier. Always respond with valid JSON only."},
                {"role": "user", "content": CLASSIFICATION_PROMPT.format(message=text)},
            ],
            "temperature": 0.1,
            "max_tokens": 800,
        },
        timeout=30.0,
    )
    response.raise_for_status()
    data = response.json()
    content = data["choices"][0]["message"]["content"]
    return _parse_json_response(content)


# ---------------------------------------------------------------------------
# Provider: OpenAI API
# ---------------------------------------------------------------------------
def _classify_openai(text: str) -> dict:
    """Call OpenAI API (GPT-4o-mini or similar)."""
    import httpx

    if not settings.OPENAI_API_KEY:
        raise ValueError("OPENAI_API_KEY not configured")

    response = httpx.post(
        f"{settings.OPENAI_BASE_URL}/chat/completions",
        headers={
            "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
            "Content-Type": "application/json",
        },
        json={
            "model": settings.OPENAI_MODEL,
            "messages": [
                {"role": "system", "content": "You are a hotel guest message classifier. Always respond with valid JSON only."},
                {"role": "user", "content": CLASSIFICATION_PROMPT.format(message=text)},
            ],
            "temperature": 0.1,
            "max_tokens": 800,
        },
        timeout=30.0,
    )
    response.raise_for_status()
    data = response.json()
    content = data["choices"][0]["message"]["content"]
    return _parse_json_response(content)


# ---------------------------------------------------------------------------
# Provider: AWS Bedrock (Claude, Llama, Mistral)
# ---------------------------------------------------------------------------
def _classify_bedrock(text: str) -> dict:
    """Call AWS Bedrock using boto3."""
    import boto3

    session_kwargs = {"region_name": settings.AWS_REGION}
    if settings.AWS_ACCESS_KEY_ID and settings.AWS_SECRET_ACCESS_KEY:
        session_kwargs["aws_access_key_id"] = settings.AWS_ACCESS_KEY_ID
        session_kwargs["aws_secret_access_key"] = settings.AWS_SECRET_ACCESS_KEY

    client = boto3.client("bedrock-runtime", **session_kwargs)

    prompt_content = CLASSIFICATION_PROMPT.format(message=text)
    model_id = settings.BEDROCK_MODEL_ID

    # Anthropic Claude models use the Messages API
    if "anthropic" in model_id:
        body = json.dumps({
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 800,
            "temperature": 0.1,
            "messages": [
                {"role": "user", "content": prompt_content}
            ],
        })
    # Meta Llama models
    elif "meta" in model_id:
        body = json.dumps({
            "prompt": f"<s>[INST] {prompt_content} [/INST]",
            "max_gen_len": 800,
            "temperature": 0.1,
        })
    # Mistral models
    elif "mistral" in model_id:
        body = json.dumps({
            "prompt": f"<s>[INST] {prompt_content} [/INST]",
            "max_tokens": 800,
            "temperature": 0.1,
        })
    else:
        # Generic fallback
        body = json.dumps({
            "inputText": prompt_content,
            "textGenerationConfig": {"maxTokenCount": 800, "temperature": 0.1},
        })

    response = client.invoke_model(
        modelId=model_id,
        contentType="application/json",
        accept="application/json",
        body=body,
    )

    response_body = json.loads(response["body"].read())

    # Extract text based on model type
    if "anthropic" in model_id:
        content = response_body["content"][0]["text"]
    elif "meta" in model_id:
        content = response_body.get("generation", "")
    elif "mistral" in model_id:
        content = response_body.get("outputs", [{}])[0].get("text", "")
    else:
        content = response_body.get("results", [{}])[0].get("outputText", "")

    return _parse_json_response(content)


# ---------------------------------------------------------------------------
# Provider: Mock (rule-based, offline)
# ---------------------------------------------------------------------------
def _classify_mock(text: str) -> dict:
    """Rule-based mock classifier for deterministic demo results."""
    return mock_classify(text)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _parse_json_response(content: str) -> dict:
    """Extract JSON from LLM response, handling markdown code blocks."""
    content = content.strip()
    # Remove markdown code blocks if present
    if content.startswith("```"):
        content = re.sub(r'^```(?:json)?\s*', '', content)
        content = re.sub(r'\s*```$', '', content)
    # Find JSON object
    json_match = re.search(r'\{.*\}', content, re.DOTALL)
    if json_match:
        return json.loads(json_match.group())
    raise ValueError(f"No valid JSON found in response: {content[:200]}")


# ===========================================================================
# Mock classifier (unchanged from original)
# ===========================================================================
def mock_classify(text: str) -> dict:
    """Rule-based mock classifier for deterministic demo results."""
    lower = text.lower().strip()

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

    # Detect profanity/slang/curses — escalate with apology
    if _has_profanity(lower):
        category = _detect_category(lower)
        team = _detect_team(lower, category)
        return _build_result(
            message_type="Complaint",
            category=category,
            sentiment="Angry",
            severity="High",
            urgency="Immediate",
            summary=f"Guest is extremely upset and using strong language — immediate attention required",
            recommended_action=f"Duty Manager to personally reach out and resolve. Assign {team} for technical resolution.",
            assigned_team="Duty Manager",
            sla_minutes=15,
            requires_tracking=True,
            requires_escalation=True,
            guest_response_type="apology",
            tasks=[
                {"title": "Duty Manager personal follow-up with guest", "assignedTeam": "Duty Manager", "priority": "Critical"},
                {"title": _generate_task_title(text, team), "assignedTeam": team, "priority": "High"},
            ],
        )

    is_critical = any(kw in lower for kw in CRITICAL_KEYWORDS)
    is_escalation = any(kw in lower for kw in ESCALATION_KEYWORDS)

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

    if _is_negative_feedback(lower):
        return _build_result(
            message_type="Feedback",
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
            sla_minutes=_get_sla(severity, category),
            requires_tracking=True,
            requires_escalation=is_critical or is_escalation,
            guest_response_type="acknowledgement",
            tasks=[{"title": _generate_task_title(text, team), "assignedTeam": team, "priority": severity}],
        )

    if _is_complaint(lower):
        category = _detect_category(lower)
        team = _detect_team(lower, category)
        severity = "Critical" if is_critical else ("High" if is_escalation else _detect_severity(lower))
        sentiment = "Angry" if is_critical else ("Frustrated" if is_escalation else "Negative")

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
            sla_minutes=_get_sla(severity, category),
            requires_tracking=True,
            requires_escalation=is_critical or is_escalation or severity in ["High", "Critical"],
            guest_response_type="acknowledgement",
            tasks=tasks,
        )

    return _build_result(
        message_type="Feedback",
        category=_detect_category(lower) or "Other",
        sentiment="Neutral",
        severity="Low",
        urgency="Low",
        summary=f"General guest message: {text[:80]}",
        recommended_action="Review message and respond if needed",
        assigned_team="Guest Relations",
        sla_minutes=_get_sla("Low", _detect_category(lower) or "Other"),
        requires_tracking=False,
        requires_escalation=False,
        guest_response_type="acknowledgement",
        tasks=[],
    )


def _is_positive_feedback(text: str) -> bool:
    positive_words = ["excellent", "great", "wonderful", "amazing", "love", "thank", "polite", "impressed", "beautiful", "perfect", "fantastic"]
    has_positive = any(w in text for w in positive_words)
    negative_words = ["not", "don't", "didn't", "wasn't", "problem", "issue", "complaint"]
    has_negative = any(w in text for w in negative_words)
    return has_positive and not has_negative


def _is_negative_feedback(text: str) -> bool:
    feedback_words = ["disappointing", "disappointed", "unsatisfactory", "poor service", "unhappy", "not happy", "bad experience"]
    request_words = ["send", "need", "want", "can i get", "please", "bring"]
    has_feedback = any(w in text for w in feedback_words)
    has_request = any(w in text for w in request_words)
    return has_feedback and not has_request


def _is_request(text: str) -> bool:
    request_indicators = ["please send", "can i get", "need", "want", "request", "bring me", "could you", "would you", "late checkout", "extra", "order food", "order room service", "send me", "arrange"]
    return any(ind in text for ind in request_indicators)


def _is_greeting_or_ambiguous(text: str) -> bool:
    greetings = ["hi", "hello", "hey", "good morning", "good evening", "good night",
                 "good afternoon", "thanks", "thank you", "ok", "okay", "bye",
                 "how are you", "namaste", "hola"]
    if text in greetings or len(text) < 5:
        return True
    if any(text.startswith(g) for g in greetings) and len(text) < 15:
        return True
    return False


def _has_profanity(text: str) -> bool:
    """Detect profanity, slang, curses, and abusive language."""
    profanity_words = [
        "fuck", "shit", "damn", "hell", "ass", "bitch", "crap", "bastard",
        "wtf", "stfu", "idiot", "stupid", "dumb", "moron", "useless",
        "pathetic", "disgusting", "trash", "garbage", "scam",
        "bullshit", "bloody", "suck", "sucks", "piss", "freaking",
        "incompetent", "joke", "clown", "fraud",
    ]
    return any(w in text for w in profanity_words)


def _is_complaint(text: str) -> bool:
    complaint_words = [
        "not working", "broken", "problem", "issue", "complaint",
        "uncomfortable", "not cooling", "dirty", "stain", "smell",
        "noise", "loud", "disturb", "slow", "cold", "hot", "warm",
        "leak", "damage", "worst", "terrible", "horrible", "awful",
        "unacceptable", "ridiculous", "sick", "pain", "hurt",
        "angry", "frustrated", "annoyed", "waiting", "still",
        "nobody", "no one", "ignored", "rude", "bad", "poor",
        "doesn't work", "can't", "won't", "failed", "missing",
    ]
    return any(w in text for w in complaint_words)


def _detect_category(text: str) -> str:
    if any(w in text for w in ["towel", "clean", "housekeeping", "bed", "pillow", "sheets"]):
        return "Housekeeping"
    if any(w in text for w in ["ac", "air conditioning", "cooling", "heating", "tv", "remote", "minibar", "fridge"]):
        return "In-Room Amenities"
    if any(w in text for w in ["plumbing", "leak", "water", "broken", "maintenance", "repair", "light"]):
        return "Maintenance"
    if any(w in text for w in ["order food", "room service", "menu", "hungry", "meal", "lunch", "dinner order", "breakfast order"]):
        return "Kitchen Service"
    if any(w in text for w in ["food", "breakfast", "dinner", "restaurant"]):
        return "F&B"
    if any(w in text for w in ["bill", "charge", "payment", "invoice"]):
        return "Billing"
    if any(w in text for w in ["staff", "reception", "front desk", "rude", "service"]):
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
        "Kitchen Service": "F&B",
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
    high_words = ["not working", "broken", "urgent", "immediately", "impossible", "unbearable"]
    if any(w in text.lower() for w in high_words):
        return "High"
    medium_words = ["uncomfortable", "inconvenient", "waiting", "slow", "not cooling"]
    if any(w in text.lower() for w in medium_words):
        return "Medium"
    return "Low"


def _get_sla(severity: str, category: str = "") -> int:
    """Get SLA in minutes based on severity and category."""
    # Severity overrides for critical/high
    if severity == "Critical":
        return 15
    if severity == "High":
        return 30

    # Category-based SLAs for medium/low
    category_sla = {
        "Housekeeping": 30,
        "In-Room Amenities": 15,
        "Wi-Fi": 15,
        "Staff Service": 15,
        "Maintenance": 120,
        "Kitchen Service": 120,
        "F&B": 120,
    }

    if category in category_sla:
        return category_sla[category]

    # Default for low criticality
    if severity == "Low":
        return 180

    return 120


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
