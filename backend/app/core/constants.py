CASE_ID_PREFIX = "PP"

MESSAGE_TYPES = ["Request", "Complaint", "Concern", "Feedback"]

CATEGORIES = [
    "Housekeeping", "In-Room Amenities", "Maintenance",
    "F&B", "Billing", "Staff Service", "Noise", "Wi-Fi", "Other"
]

SENTIMENTS = ["Positive", "Neutral", "Negative", "Frustrated", "Angry", "Worried"]

SEVERITIES = ["Low", "Medium", "High", "Critical"]

URGENCIES = ["Low", "Medium", "High", "Immediate"]

TEAMS = [
    "Housekeeping", "Engineering", "Front Desk",
    "Guest Relations", "F&B", "Duty Manager"
]

CASE_STATUSES = [
    "Submitted", "Classified", "Assigned",
    "In Progress", "Escalated", "Resolved", "Closed"
]

CLOSURE_REACTIONS = ["satisfied", "neutral", "not_satisfied"]

GUEST_RESPONSE_TYPES = ["thank_you", "apology", "acknowledgement"]

CRITICAL_KEYWORDS = [
    "health", "safety", "child sick", "bad smell", "injury",
    "danger", "fire", "blood", "emergency", "allergic", "unsafe"
]

ESCALATION_KEYWORDS = [
    "already complained", "nobody came", "second time",
    "third time", "repeated", "still not", "waiting for hours",
    "angry", "furious", "ignored", "no one responded", "nobody",
    "waiting"
]
