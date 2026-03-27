"""Safe red-team simulation engine for SentinelMesh."""

from __future__ import annotations

import copy
import random
from typing import Any


SCENARIOS: list[dict[str, Any]] = [
    {
        "id": "phishing_lateral_move",
        "name": "Phishing to Lateral Movement",
        "headline": "Simulate a login-themed phishing campaign that expands into internal movement.",
        "description": (
            "A finance user receives a convincing login-reset email, submits credentials, "
            "and the attacker attempts follow-on movement toward sensitive assets."
        ),
        "objective_options": [
            "credential_theft",
            "lateral_movement",
            "data_exfiltration",
        ],
        "recommended_target": "Finance Workstation",
        "default_target_type": "endpoint",
        "modules": ["phishing_detection", "alerts", "risk_scoring", "honeypot"],
        "base_risk": 82,
        "story": [
            {
                "step": "recon",
                "label": "Identity Profiling",
                "details": "Attacker enumerates employee naming patterns and public inbox conventions.",
                "base_detected": False,
                "module": None,
                "base_confidence": 22,
            },
            {
                "step": "initial_access",
                "label": "Phishing Delivery",
                "details": "A login-themed email is sent with an urgency cue and a spoofed review portal.",
                "base_detected": True,
                "module": "phishing_detection",
                "base_confidence": 84,
            },
            {
                "step": "execution",
                "label": "Credential Harvest",
                "details": "User visits a fake sign-in page and enters credentials before intervention.",
                "base_detected": True,
                "module": "alerts",
                "base_confidence": 71,
            },
            {
                "step": "lateral_movement",
                "label": "Mailbox and Drive Pivot",
                "details": "The attacker reuses the stolen identity to access additional collaboration assets.",
                "base_detected": True,
                "module": "risk_scoring",
                "base_confidence": 66,
            },
            {
                "step": "exfiltration",
                "label": "Sensitive File Collection",
                "details": "Financial spreadsheets are staged for outbound transfer to external storage.",
                "base_detected": False,
                "module": "honeypot",
                "base_confidence": 58,
            },
        ],
        "weakness_pool": [
            {
                "title": "Credential-harvest flow reached an exposed user cohort",
                "severity": "high",
                "root_cause": "Insufficient friction on login-themed phishing messages.",
                "impact": "Compromised identities can unlock email, shared drives, and internal movement.",
            },
            {
                "title": "Post-login anomaly detection reacted after first access",
                "severity": "medium",
                "root_cause": "Session and geo-behavior monitoring thresholds are too lenient.",
                "impact": "Attackers can operate briefly before response logic escalates.",
            },
        ],
        "recommendations": [
            "Enable stronger mailbox controls for login-themed phishing messages.",
            "Require step-up verification for finance and privileged sign-ins.",
            "Deploy a deception login flow to trap suspicious credential replay.",
        ],
        "healing_actions": [
            "Quarantine suspicious email campaign",
            "Force reset compromised credentials",
            "Enable conditional access policy for finance users",
            "Create deceptive login canary for lookalike domains",
        ],
    },
    {
        "id": "malicious_attachment",
        "name": "Malicious Attachment on Endpoint",
        "headline": "Simulate a malware-laced attachment and observe endpoint containment readiness.",
        "description": (
            "A user opens a disguised attachment, the payload attempts execution, "
            "and SentinelMesh evaluates malware scoring, alerts, and containment."
        ),
        "objective_options": [
            "endpoint_compromise",
            "persistence",
            "data_exfiltration",
        ],
        "recommended_target": "HR Laptop",
        "default_target_type": "endpoint",
        "modules": ["malware_detection", "alerts", "risk_scoring"],
        "base_risk": 76,
        "story": [
            {
                "step": "delivery",
                "label": "Attachment Delivery",
                "details": "A malicious invoice attachment is delivered to a high-volume operational inbox.",
                "base_detected": False,
                "module": None,
                "base_confidence": 28,
            },
            {
                "step": "execution",
                "label": "Payload Execution",
                "details": "The file launches and spawns suspicious child process behavior on the endpoint.",
                "base_detected": True,
                "module": "malware_detection",
                "base_confidence": 87,
            },
            {
                "step": "persistence",
                "label": "Persistence Attempt",
                "details": "Registry and scheduled task modifications are simulated for reboot survival.",
                "base_detected": True,
                "module": "alerts",
                "base_confidence": 74,
            },
            {
                "step": "evasion",
                "label": "Defense Evasion",
                "details": "The payload mutates file characteristics to test heuristic resilience.",
                "base_detected": True,
                "module": "risk_scoring",
                "base_confidence": 64,
            },
        ],
        "weakness_pool": [
            {
                "title": "Attachment policy allows risky document types into user inboxes",
                "severity": "high",
                "root_cause": "Attachment filtering and sandbox gating are not strict enough.",
                "impact": "A malicious file can reach the endpoint before deeper analysis blocks it.",
            },
            {
                "title": "Containment recommendations are not yet automated",
                "severity": "medium",
                "root_cause": "Analysts must manually isolate impacted hosts after alerting.",
                "impact": "Response lag increases the window for persistence and follow-on actions.",
            },
        ],
        "recommendations": [
            "Route suspicious office documents through mandatory detonation before delivery.",
            "Auto-isolate endpoints with combined malware and persistence indicators.",
            "Tighten attachment policy for invoice and payment-themed messages.",
        ],
        "healing_actions": [
            "Hash and quarantine suspicious attachment family",
            "Isolate simulated endpoint session",
            "Raise alert severity for process-spawn plus persistence chain",
            "Publish endpoint cleanup playbook to analysts",
        ],
    },
    {
        "id": "vuln_asset_pivot",
        "name": "Vulnerable Asset to Lateral Pivot",
        "headline": "Simulate exploitation of an exposed weak asset and expansion across the environment.",
        "description": (
            "An attacker finds an internet-facing weak service, gains foothold access, "
            "and attempts to reach adjacent assets and sensitive data paths."
        ),
        "objective_options": [
            "initial_access",
            "privilege_escalation",
            "lateral_movement",
        ],
        "recommended_target": "Public API Gateway",
        "default_target_type": "service",
        "modules": ["vulnerability_engine", "alerts", "risk_scoring", "honeypot"],
        "base_risk": 88,
        "story": [
            {
                "step": "recon",
                "label": "Internet-Facing Recon",
                "details": "The attacker profiles headers, banners, and exposed versions on a public endpoint.",
                "base_detected": False,
                "module": None,
                "base_confidence": 18,
            },
            {
                "step": "initial_access",
                "label": "Known Vulnerability Exploitation",
                "details": "A high-severity weakness is used to gain an application foothold.",
                "base_detected": True,
                "module": "vulnerability_engine",
                "base_confidence": 79,
            },
            {
                "step": "privilege_escalation",
                "label": "Privilege Escalation",
                "details": "The attacker abuses weak service permissions to extend access depth.",
                "base_detected": True,
                "module": "alerts",
                "base_confidence": 69,
            },
            {
                "step": "lateral_movement",
                "label": "Adjacent Asset Discovery",
                "details": "Reachability checks and reused trust paths are simulated across internal segments.",
                "base_detected": True,
                "module": "risk_scoring",
                "base_confidence": 61,
            },
            {
                "step": "collection",
                "label": "Sensitive Data Collection",
                "details": "The attacker enumerates secrets, internal docs, and service credentials.",
                "base_detected": False,
                "module": "honeypot",
                "base_confidence": 56,
            },
        ],
        "weakness_pool": [
            {
                "title": "Externally exposed high-severity service remains reachable",
                "severity": "critical",
                "root_cause": "Patch and segmentation gaps on an internet-facing service.",
                "impact": "A public foothold can become an internal trust pivot.",
            },
            {
                "title": "Lateral trust boundaries are too permissive",
                "severity": "high",
                "root_cause": "Flat access paths and weak privilege scoping across adjacent services.",
                "impact": "Compromise spreads faster than analysts can contain it.",
            },
        ],
        "recommendations": [
            "Patch or shield the exposed service tied to the simulated weakness.",
            "Segment the public-facing tier from sensitive internal workloads.",
            "Plant deception artifacts near sensitive paths to trigger earlier pivot detection.",
        ],
        "healing_actions": [
            "Raise emergency patch advisory on exposed service",
            "Restrict east-west movement across impacted segment",
            "Enable watchlist for privilege escalation indicators",
            "Seed high-value decoys around secrets and admin paths",
        ],
    },
]


DIFFICULTY_FACTORS = {
    "easy": {"attack_shift": -10, "coverage_shift": 8, "healing_shift": 7},
    "medium": {"attack_shift": 0, "coverage_shift": 0, "healing_shift": 0},
    "hard": {"attack_shift": 9, "coverage_shift": -7, "healing_shift": -6},
}


def list_scenarios() -> list[dict[str, Any]]:
    """Return compact scenario metadata for the launcher."""

    scenarios = []
    for scenario in SCENARIOS:
        scenarios.append(
            {
                "id": scenario["id"],
                "name": scenario["name"],
                "headline": scenario["headline"],
                "description": scenario["description"],
                "recommended_target": scenario["recommended_target"],
                "default_target_type": scenario["default_target_type"],
                "objective_options": scenario["objective_options"],
                "modules": scenario["modules"],
            }
        )
    return scenarios


def _clamp(value: int, lower: int = 0, upper: int = 100) -> int:
    return max(lower, min(upper, value))


def _find_scenario(scenario_id: str) -> dict[str, Any]:
    for scenario in SCENARIOS:
        if scenario["id"] == scenario_id:
            return copy.deepcopy(scenario)
    raise ValueError(f"Unknown scenario '{scenario_id}'")


def _status_from_step(success_pressure: int, detected: bool) -> str:
    if success_pressure >= 78 and not detected:
        return "completed"
    if success_pressure >= 64 and detected:
        return "partial"
    if detected:
        return "detected"
    return "blocked"


def run_simulation(
    *,
    scenario_id: str,
    target_asset: str,
    difficulty: str,
    mode: str,
    objective: str,
) -> dict[str, Any]:
    """Run a safe, synthetic red-team simulation."""

    scenario = _find_scenario(scenario_id)
    if objective not in scenario["objective_options"]:
        objective = scenario["objective_options"][0]

    factor = DIFFICULTY_FACTORS.get(difficulty, DIFFICULTY_FACTORS["medium"])
    coverage_scores: list[int] = []
    detection_rows: list[dict[str, Any]] = []
    timeline: list[dict[str, Any]] = []

    for index, step in enumerate(scenario["story"], start=1):
        confidence = _clamp(step["base_confidence"] + factor["coverage_shift"] + random.randint(-5, 5))
        detected = step["base_detected"]

        if difficulty == "easy" and step["base_detected"]:
            detected = True
        elif difficulty == "hard" and confidence < 63:
            detected = False

        attack_success_pressure = _clamp(
            scenario["base_risk"] + factor["attack_shift"] + random.randint(-8, 8) - (confidence // 6)
        )
        status = _status_from_step(attack_success_pressure, detected)
        response_delay = round(max(0.4, 2.4 - confidence / 55 + random.uniform(0.05, 0.55)), 2)
        timestamp = f"T+{(index - 1) * 3:02d}m"

        timeline.append(
            {
                "step": step["step"],
                "label": step["label"],
                "status": status,
                "detected": detected,
                "module": step["module"],
                "confidence": confidence if step["module"] else None,
                "response_delay_s": response_delay if detected else None,
                "details": step["details"],
                "timestamp": timestamp,
            }
        )

        if step["module"]:
            detection_rows.append(
                {
                    "module": step["module"],
                    "stage": step["step"],
                    "label": step["label"],
                    "verdict": "detected" if detected else "missed",
                    "confidence": confidence,
                    "response_delay_s": response_delay if detected else None,
                }
            )
            coverage_scores.append(confidence if detected else max(18, confidence - 35))

    detected_count = len([row for row in timeline if row["detected"]])
    total_steps = len(timeline)
    attack_success_rate = _clamp(int((sum(1 for row in timeline if row["status"] in {"completed", "partial"}) / total_steps) * 100))
    detection_coverage = _clamp(int(sum(coverage_scores) / max(len(coverage_scores), 1)))
    response_readiness = _clamp(int((detection_coverage * 0.55) + (detected_count / total_steps) * 45 + factor["healing_shift"]))

    projected_score = _clamp(scenario["base_risk"] - (response_readiness // 2) - factor["healing_shift"])
    current_score = _clamp(scenario["base_risk"] + factor["attack_shift"] + random.randint(-3, 4))

    if current_score >= 80:
        risk_level = "critical"
        overall_result = "partial_success" if detection_coverage >= 65 else "success"
    elif current_score >= 65:
        risk_level = "high"
        overall_result = "partial_success"
    else:
        risk_level = "medium"
        overall_result = "blocked"

    weaknesses = []
    for weakness in scenario["weakness_pool"]:
        weaknesses.append(
            {
                **weakness,
                "affected_asset": target_asset or scenario["recommended_target"],
            }
        )

    healing_statuses = ["queued", "deploying", "stabilized", "monitoring"]
    healing_feed = []
    for index, action in enumerate(scenario["healing_actions"]):
        healing_feed.append(
            {
                "title": action,
                "status": healing_statuses[min(index, len(healing_statuses) - 1)],
                "owner": ["Mail Gateway", "Identity Team", "SOC", "Platform Team"][index % 4],
                "eta": f"{8 + index * 3} min",
            }
        )

    return {
        "simulation_id": f"rt-{random.randint(1000, 9999)}",
        "scenario": {
            "id": scenario["id"],
            "name": scenario["name"],
            "target_asset": target_asset or scenario["recommended_target"],
            "difficulty": difficulty,
            "mode": mode,
            "objective": objective,
        },
        "summary": {
            "overall_result": overall_result,
            "attack_success_rate": attack_success_rate,
            "detection_coverage": detection_coverage,
            "response_readiness": response_readiness,
            "risk_level": risk_level,
        },
        "timeline": timeline,
        "detections": detection_rows,
        "weaknesses": weaknesses,
        "recommendations": scenario["recommendations"],
        "healing_feed": healing_feed,
        "risk_delta": {
            "current_score": current_score,
            "projected_score_after_top_fixes": projected_score,
        },
    }
