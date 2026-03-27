from fastapi import APIRouter

from ai_engine.honeypot.attacker_profiler import list_attacker_profiles
from ai_engine.honeypot.honeypot_manager import (
    get_decoys,
    get_overview,
    get_rules,
    get_sessions,
    simulate_interaction,
)


router = APIRouter(prefix="/api/honeypot", tags=["Honeypot"])


@router.get("/overview")
async def honeypot_overview():
    return get_overview()


@router.get("/decoys")
async def honeypot_decoys():
    return {"decoys": get_decoys()}


@router.get("/sessions")
async def honeypot_sessions():
    return {"sessions": get_sessions()}


@router.get("/profiles")
async def honeypot_profiles():
    return {"profiles": list_attacker_profiles()}


@router.get("/rules")
async def honeypot_rules():
    return {"rules": get_rules()}


@router.post("/simulate")
async def honeypot_simulate():
    return simulate_interaction()


@router.get("/health")
async def honeypot_health():
    return {"status": "ok", "module": "honeypot"}
