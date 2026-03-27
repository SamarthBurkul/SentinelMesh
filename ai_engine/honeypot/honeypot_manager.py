"""Safe honeypot simulation state for SentinelMesh."""

from __future__ import annotations

from datetime import datetime, timedelta


NOW = datetime.utcnow()


def get_decoys() -> list[dict]:
    return [
        {
            "id": "DEC-SSH-01",
            "name": "Finance SSH Node",
            "type": "ssh",
            "status": "active",
            "exposure": "internet-facing",
            "risk_label": "high-signal",
            "interaction_count": 14,
            "last_touched": (NOW - timedelta(minutes=11)).isoformat() + "Z",
            "bait": "Fake Linux admin shell with seeded finance hostnames",
        },
        {
            "id": "DEC-WEB-02",
            "name": "Admin Login Portal",
            "type": "web_portal",
            "status": "active",
            "exposure": "internal",
            "risk_label": "credential trap",
            "interaction_count": 9,
            "last_touched": (NOW - timedelta(minutes=21)).isoformat() + "Z",
            "bait": "SSO-style admin panel with deceptive tenant branding",
        },
        {
            "id": "DEC-DB-03",
            "name": "Payroll Database Mirror",
            "type": "database",
            "status": "active",
            "exposure": "internal",
            "risk_label": "data lure",
            "interaction_count": 4,
            "last_touched": (NOW - timedelta(hours=1, minutes=4)).isoformat() + "Z",
            "bait": "Read-only fake payroll schema with honeytables",
        },
        {
            "id": "DEC-FILE-04",
            "name": "Executive Share",
            "type": "file_share",
            "status": "adaptive",
            "exposure": "internal",
            "risk_label": "lateral movement trap",
            "interaction_count": 6,
            "last_touched": (NOW - timedelta(minutes=37)).isoformat() + "Z",
            "bait": "Canary documents and fake board minutes",
        },
    ]


def get_sessions() -> list[dict]:
    return [
        {
            "id": "SES-8801",
            "source_ip": "185.220.101.45",
            "protocol": "ssh",
            "decoy_id": "DEC-SSH-01",
            "severity": "critical",
            "outcome": "credential_spray",
            "commands": ["whoami", "uname -a", "cat /etc/passwd", "sudo -l"],
            "first_seen": (NOW - timedelta(minutes=14)).isoformat() + "Z",
            "last_seen": (NOW - timedelta(minutes=11)).isoformat() + "Z",
        },
        {
            "id": "SES-8802",
            "source_ip": "203.0.113.77",
            "protocol": "https",
            "decoy_id": "DEC-WEB-02",
            "severity": "high",
            "outcome": "credential_harvest_attempt",
            "commands": ["GET /login", "POST /auth", "POST /auth/reset"],
            "first_seen": (NOW - timedelta(minutes=23)).isoformat() + "Z",
            "last_seen": (NOW - timedelta(minutes=21)).isoformat() + "Z",
        },
        {
            "id": "SES-8803",
            "source_ip": "198.51.100.22",
            "protocol": "smb",
            "decoy_id": "DEC-FILE-04",
            "severity": "medium",
            "outcome": "share_enumeration",
            "commands": ["list share", "open Board_Q3_plan.docx", "copy canary_budget.xlsx"],
            "first_seen": (NOW - timedelta(minutes=41)).isoformat() + "Z",
            "last_seen": (NOW - timedelta(minutes=37)).isoformat() + "Z",
        },
        {
            "id": "SES-8804",
            "source_ip": "91.108.4.170",
            "protocol": "sql",
            "decoy_id": "DEC-DB-03",
            "severity": "high",
            "outcome": "schema_recon",
            "commands": ["SHOW DATABASES", "SELECT * FROM employees", "SELECT * FROM payroll_admins"],
            "first_seen": (NOW - timedelta(hours=1, minutes=9)).isoformat() + "Z",
            "last_seen": (NOW - timedelta(hours=1, minutes=4)).isoformat() + "Z",
        },
    ]


def get_rules() -> list[dict]:
    return [
        {
            "id": "RULE-HT-01",
            "name": "Admin Portal Credential Trap",
            "trigger": "Any login submission to decoy admin portal",
            "action": "Raise critical alert and flag credential compromise workflow",
            "status": "enabled",
        },
        {
            "id": "RULE-HT-02",
            "name": "Fake Credential Replay",
            "trigger": "Honey credential used on any decoy asset",
            "action": "Escalate to identity risk event and notify alert center",
            "status": "enabled",
        },
        {
            "id": "RULE-HT-03",
            "name": "Canary File Open",
            "trigger": "Sensitive decoy document is opened or copied",
            "action": "Raise medium alert and enrich attacker profile as lateral movement",
            "status": "enabled",
        },
    ]


def get_profiles() -> list[dict]:
    return [
        {
            "id": "PROF-01",
            "label": "Credential Harvester",
            "confidence": 87,
            "source_ip": "203.0.113.77",
            "behavior": "Focused on login flows and password reset paths",
            "risk_summary": "Likely phishing follow-on actor attempting credential validation.",
        },
        {
            "id": "PROF-02",
            "label": "Opportunistic Scanner",
            "confidence": 72,
            "source_ip": "185.220.101.45",
            "behavior": "Enumerates shell access and privilege boundaries quickly",
            "risk_summary": "Likely internet scanner progressing into credential spray behavior.",
        },
        {
            "id": "PROF-03",
            "label": "Lateral Movement Attempt",
            "confidence": 76,
            "source_ip": "198.51.100.22",
            "behavior": "Enumerates file shares and high-value document names",
            "risk_summary": "Actor appears to be exploring internal trust paths and data lures.",
        },
    ]


def get_overview() -> dict:
    decoys = get_decoys()
    sessions = get_sessions()
    high_risk = len([session for session in sessions if session["severity"] in {"critical", "high"}])
    return {
        "active_decoys": len([item for item in decoys if item["status"] in {"active", "adaptive"}]),
        "sessions_today": len(sessions),
        "triggered_traps": sum(item["interaction_count"] for item in decoys),
        "high_risk_interactions": high_risk,
    }


def simulate_interaction() -> dict:
    decoy = get_decoys()[1]
    session = {
        "id": "SES-8899",
        "source_ip": "104.21.14.101",
        "protocol": "https",
        "decoy_id": decoy["id"],
        "severity": "critical",
        "outcome": "deception_triggered",
        "commands": ["GET /login", "POST /auth", "POST /admin/export"],
        "first_seen": NOW.isoformat() + "Z",
        "last_seen": NOW.isoformat() + "Z",
    }
    profile = {
        "id": "PROF-99",
        "label": "Human-Driven Exploration",
        "confidence": 82,
        "source_ip": session["source_ip"],
        "behavior": "Explores multiple admin endpoints after initial portal interaction",
        "risk_summary": "Behavior suggests hands-on-keyboard follow-up after finding a promising login lure.",
    }
    return {
        "decoy": decoy,
        "session": session,
        "profile": profile,
        "alert_message": "Decoy admin portal touched and post-login exploration detected.",
    }
