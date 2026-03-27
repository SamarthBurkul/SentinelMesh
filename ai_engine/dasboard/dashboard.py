from fastapi import APIRouter

router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"]
)


@router.get("/stats")
def get_stats():
    return {
        "total_threats": 1544,
        "active_alerts": 23,
        "blocked_ips": 287,
        "risk_score": 72
    }


@router.get("/threats")
def threat_activity():
    return {
        "data": [
            {"time": "10:00", "threats": 12},
            {"time": "11:00", "threats": 25},
            {"time": "12:00", "threats": 8},
            {"time": "13:00", "threats": 30},
            {"time": "14:00", "threats": 18}
        ]
    }


@router.get("/attack-types")
def attack_types():
    return {
        "data": {
            "malware": 40,
            "phishing": 25,
            "ddos": 20,
            "bruteforce": 15
        }
    }


@router.get("/recent")
def recent_incidents():
    return {
        "data": [
            {"time": "10:45", "type": "Malware", "status": "Blocked"},
            {"time": "11:02", "type": "Login Attempt", "status": "Failed"},
            {"time": "11:10", "type": "Phishing", "status": "Detected"}
        ]
    }