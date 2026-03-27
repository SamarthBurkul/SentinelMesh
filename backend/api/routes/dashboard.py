import random
import datetime

from fastapi import APIRouter

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


# ─────────────────────────────────────────────
# /api/dashboard/stats
# ─────────────────────────────────────────────
@router.get("/stats")
def get_stats():
    """Return top-level KPI counters for the dashboard."""
    return {
        "total_threats": random.randint(1400, 1700),
        "active_alerts": random.randint(15, 40),
        "blocked_ips": random.randint(240, 350),
        "risk_score": random.randint(55, 92),
    }


# ─────────────────────────────────────────────
# /api/dashboard/threats  (line-chart data)
# ─────────────────────────────────────────────
@router.get("/threats")
def threat_activity():
    """Return hourly threat counts for the last 24 hours."""
    now = datetime.datetime.utcnow()
    data = []
    for h in range(24):
        hour = (now - datetime.timedelta(hours=23 - h)).strftime("%H:%M")
        data.append({"time": hour, "threats": random.randint(4, 120)})
    return {"data": data}


# ─────────────────────────────────────────────
# /api/dashboard/attack-types  (donut chart)
# ─────────────────────────────────────────────
@router.get("/attack-types")
def attack_types():
    """Return percentage breakdown of attack categories."""
    malware    = random.randint(30, 50)
    phishing   = random.randint(15, 30)
    ddos       = random.randint(10, 25)
    bruteforce = 100 - malware - phishing - ddos
    return {
        "data": {
            "Malware":    malware,
            "Phishing":   phishing,
            "DDoS":       ddos,
            "Bruteforce": bruteforce,
        }
    }


# ─────────────────────────────────────────────
# /api/dashboard/recent  (incidents table)
# ─────────────────────────────────────────────
@router.get("/recent")
def recent_incidents():
    """Return the most recent security incidents."""
    attack_types = ["Malware", "Phishing", "DDoS", "Bruteforce", "SQL Injection", "XSS", "MITM"]
    statuses     = ["Blocked", "Detected", "Failed"]
    source_ips   = [
        "192.168.1.101", "45.33.32.156", "104.21.14.101",
        "185.220.101.45", "91.108.4.170", "198.51.100.22",
        "203.0.113.77",  "172.16.254.1",
    ]

    now = datetime.datetime.utcnow()
    data = []
    for i in range(10):
        ts = now - datetime.timedelta(minutes=i * random.randint(2, 12))
        data.append({
            "time":   ts.strftime("%H:%M"),
            "type":   random.choice(attack_types),
            "source": random.choice(source_ips),
            "status": random.choice(statuses),
        })
    return {"data": data}
