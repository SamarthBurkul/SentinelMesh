from datetime import datetime, timedelta
import random

from fastapi import APIRouter


router = APIRouter(prefix="/api/alerts", tags=["Alerts"])


NOW = datetime.utcnow()

ALERTS = [
    {
        "id": "ALT-2041",
        "title": "Credential Harvest Attempt Detected",
        "type": "phishing_alert",
        "severity": "critical",
        "status": "open",
        "source_module": "phishing_detection",
        "asset": "Finance Workstation",
        "owner": "SOC Tier 1",
        "confidence": 84,
        "incident_id": "INC-9001",
        "timestamp": (NOW - timedelta(minutes=7)).isoformat() + "Z",
        "summary": "Login-themed phishing flow triggered credential theft heuristics.",
        "recommended_action": "Quarantine message, force password reset, and review mailbox rules.",
        "reason": "Lookalike domain and urgent login language matched credential theft pattern.",
        "indicators": ["login-reset-finance[.]support", "spoofed SSO theme", "user click observed"],
        "related_ids": ["ALT-2042", "ALT-2043"],
    },
    {
        "id": "ALT-2042",
        "title": "Suspicious Identity Reuse After Phishing Click",
        "type": "risk_alert",
        "severity": "high",
        "status": "in_progress",
        "source_module": "risk_scoring",
        "asset": "Finance Workstation",
        "owner": "Identity Team",
        "confidence": 79,
        "incident_id": "INC-9001",
        "timestamp": (NOW - timedelta(minutes=5)).isoformat() + "Z",
        "summary": "Correlated behavior suggests compromised credentials were reused across internal services.",
        "recommended_action": "Review sign-in trail and require step-up authentication.",
        "reason": "Identity traveled across finance tools too quickly after a suspicious mailbox event.",
        "indicators": ["new geo", "multiple apps touched", "post-click anomaly"],
        "related_ids": ["ALT-2041", "ALT-2043"],
    },
    {
        "id": "ALT-2043",
        "title": "Mailbox Rule Persistence Attempt",
        "type": "phishing_alert",
        "severity": "high",
        "status": "open",
        "source_module": "alerts",
        "asset": "Finance Workstation",
        "owner": "SOC Tier 2",
        "confidence": 73,
        "incident_id": "INC-9001",
        "timestamp": (NOW - timedelta(minutes=3)).isoformat() + "Z",
        "summary": "A suspicious inbox rule change may be hiding follow-up attacker messages.",
        "recommended_action": "Inspect mailbox rules and revoke suspicious sessions.",
        "reason": "Rule creation followed the phishing click and targeted security-themed subjects.",
        "indicators": ["auto-forwarding", "rule hide keyword", "session continuity"],
        "related_ids": ["ALT-2041", "ALT-2042"],
    },
    {
        "id": "ALT-2070",
        "title": "Malicious Attachment Execution on HR Laptop",
        "type": "malware_alert",
        "severity": "critical",
        "status": "open",
        "source_module": "malware_detection",
        "asset": "HR Laptop",
        "owner": "Endpoint Team",
        "confidence": 91,
        "incident_id": "INC-9002",
        "timestamp": (NOW - timedelta(minutes=18)).isoformat() + "Z",
        "summary": "A disguised invoice attachment triggered malware execution heuristics and process anomalies.",
        "recommended_action": "Isolate host and block hash family across endpoints.",
        "reason": "High entropy, suspicious strings, and child process spawn chain aligned with malware patterns.",
        "indicators": ["invoice_update.scr", "cmd.exe child process", "high entropy"],
        "related_ids": ["ALT-2071"],
    },
    {
        "id": "ALT-2071",
        "title": "Persistence Activity Observed After Malware Launch",
        "type": "malware_alert",
        "severity": "high",
        "status": "acknowledged",
        "source_module": "alerts",
        "asset": "HR Laptop",
        "owner": "Endpoint Team",
        "confidence": 76,
        "incident_id": "INC-9002",
        "timestamp": (NOW - timedelta(minutes=15)).isoformat() + "Z",
        "summary": "Follow-on registry and scheduled task modifications suggest persistence staging.",
        "recommended_action": "Remove persistence keys and re-image if host trust is lost.",
        "reason": "Execution phase was followed by suspicious task creation and autorun modifications.",
        "indicators": ["scheduled task", "registry autorun", "persistence chain"],
        "related_ids": ["ALT-2070"],
    },
    {
        "id": "ALT-2110",
        "title": "Exposed Service Matches Critical CVE Window",
        "type": "vulnerability_alert",
        "severity": "critical",
        "status": "open",
        "source_module": "vulnerability_engine",
        "asset": "Public API Gateway",
        "owner": "Platform Team",
        "confidence": 88,
        "incident_id": "INC-9003",
        "timestamp": (NOW - timedelta(hours=1, minutes=4)).isoformat() + "Z",
        "summary": "An internet-facing service appears exposed to a critical vulnerability with high exploit pressure.",
        "recommended_action": "Patch immediately or shield the endpoint behind compensating controls.",
        "reason": "Version fingerprinting overlaps a critical CVE and public exposure remains open.",
        "indicators": ["public exposure", "critical CVE overlap", "exploit pressure high"],
        "related_ids": ["ALT-2111"],
    },
    {
        "id": "ALT-2111",
        "title": "Lateral Pivot Risk Around Exposed API Segment",
        "type": "risk_alert",
        "severity": "medium",
        "status": "open",
        "source_module": "risk_scoring",
        "asset": "Public API Gateway",
        "owner": "Platform Team",
        "confidence": 66,
        "incident_id": "INC-9003",
        "timestamp": (NOW - timedelta(minutes=56)).isoformat() + "Z",
        "summary": "Segmentation posture around the exposed service may allow adjacent trust abuse.",
        "recommended_action": "Restrict east-west reachability and validate trust boundaries.",
        "reason": "The service sits too close to sensitive internal dependencies.",
        "indicators": ["flat trust path", "adjacent secrets", "segment weakness"],
        "related_ids": ["ALT-2110"],
    },
    {
        "id": "ALT-2150",
        "title": "Honeypot Interaction From Suspicious Source",
        "type": "honeypot_alert",
        "severity": "medium",
        "status": "resolved",
        "source_module": "honeypot",
        "asset": "Deception Node 03",
        "owner": "Threat Intel",
        "confidence": 81,
        "incident_id": "INC-9004",
        "timestamp": (NOW - timedelta(hours=2, minutes=22)).isoformat() + "Z",
        "summary": "A decoy admin path received repeated interaction from an unknown source.",
        "recommended_action": "Tag the source for future watchlisting and enrich with intel.",
        "reason": "The actor probed a deception-only path that should never receive normal traffic.",
        "indicators": ["decoy admin path", "repeated probe", "unknown source"],
        "related_ids": [],
    },
    {
        "id": "ALT-2190",
        "title": "Red Team Simulation Missed Exfiltration Stage",
        "type": "red_team_alert",
        "severity": "high",
        "status": "open",
        "source_module": "red_team",
        "asset": "Finance Workstation",
        "owner": "Detection Engineering",
        "confidence": 58,
        "incident_id": "INC-9005",
        "timestamp": (NOW - timedelta(hours=3, minutes=5)).isoformat() + "Z",
        "summary": "A simulated attacker reached file collection with weak detection coverage.",
        "recommended_action": "Tune exfiltration detection and add deception around sensitive storage paths.",
        "reason": "The red-team chain produced delayed correlation on data staging behavior.",
        "indicators": ["simulation miss", "coverage gap", "late-stage collection"],
        "related_ids": [],
    },
    {
        "id": "ALT-2221",
        "title": "Risk Score Spike Across Multiple Modules",
        "type": "risk_alert",
        "severity": "high",
        "status": "false_positive",
        "source_module": "risk_scoring",
        "asset": "Shared Services Cluster",
        "owner": "SOC Tier 1",
        "confidence": 62,
        "incident_id": "INC-9006",
        "timestamp": (NOW - timedelta(hours=4, minutes=11)).isoformat() + "Z",
        "summary": "A temporary risk surge was observed but appears tied to maintenance activity.",
        "recommended_action": "Suppress the pattern during approved maintenance windows.",
        "reason": "Planned changes touched multiple services and temporarily resembled adversarial chaining.",
        "indicators": ["maintenance window", "multi-service churn", "expected admin actions"],
        "related_ids": [],
    },
]


@router.get("/")
async def get_alerts():
    return {"count": len(ALERTS), "alerts": ALERTS}


@router.get("/summary")
async def get_alert_summary():
    open_count = len([alert for alert in ALERTS if alert["status"] == "open"])
    critical_count = len([alert for alert in ALERTS if alert["severity"] == "critical"])
    incidents = {alert["incident_id"] for alert in ALERTS}
    return {
        "open_alerts": open_count,
        "critical_alerts": critical_count,
        "incidents_today": len(incidents),
        "mean_response_minutes": random.randint(8, 17),
    }


@router.get("/incidents")
async def get_incidents():
    incidents = {}
    for alert in ALERTS:
        incidents.setdefault(
            alert["incident_id"],
            {
                "id": alert["incident_id"],
                "asset": alert["asset"],
                "severity": alert["severity"],
                "headline": alert["title"],
                "status": "active" if alert["status"] in {"open", "in_progress"} else "closed",
                "source_modules": set(),
                "alert_count": 0,
            },
        )
        incident = incidents[alert["incident_id"]]
        incident["alert_count"] += 1
        incident["source_modules"].add(alert["source_module"])
        if alert["severity"] == "critical":
            incident["severity"] = "critical"
    return {
        "incidents": [
            {
                **incident,
                "source_modules": sorted(list(incident["source_modules"])),
            }
            for incident in incidents.values()
        ]
    }


@router.get("/health")
async def alerts_health():
    return {"status": "ok", "module": "alerts"}
