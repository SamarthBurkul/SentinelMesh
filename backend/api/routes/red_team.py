from fastapi import APIRouter
from pydantic import BaseModel, Field

from ai_engine.red_team import list_scenarios, run_simulation


router = APIRouter(prefix="/api/red-team", tags=["Red Team"])


class RedTeamSimulationRequest(BaseModel):
    scenario_id: str
    target_asset: str = Field(default="Finance Workstation", min_length=2, max_length=80)
    difficulty: str = Field(default="medium")
    mode: str = Field(default="safe_demo")
    objective: str = Field(default="credential_theft")


@router.get("/scenarios")
async def get_scenarios():
    return {"scenarios": list_scenarios()}


@router.post("/simulate")
async def simulate_red_team(payload: RedTeamSimulationRequest):
    return run_simulation(
        scenario_id=payload.scenario_id,
        target_asset=payload.target_asset.strip(),
        difficulty=payload.difficulty.lower(),
        mode=payload.mode,
        objective=payload.objective,
    )


@router.get("/health")
async def red_team_health():
    return {"status": "ok", "module": "red_team"}
