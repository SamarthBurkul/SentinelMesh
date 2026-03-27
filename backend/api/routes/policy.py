from fastapi import APIRouter
from pydantic import BaseModel, Field

from ai_engine.policy_interface.llm_rag_engine import answer_policy_query
from ai_engine.policy_interface.policy_loader import load_policy_corpus


router = APIRouter(prefix="/api/policy", tags=["Policy Chat"])


class PolicyQueryRequest(BaseModel):
    query: str = Field(min_length=4, max_length=300)


@router.get("/sources")
async def get_policy_sources():
    corpus = load_policy_corpus()
    return {
        "sources": [
            {
                "id": item["id"],
                "title": item["title"],
                "source": item["source"],
                "path": item["path"],
                "section_count": len(item["sections"]),
            }
            for item in corpus
        ]
    }


@router.post("/ask")
async def ask_policy(payload: PolicyQueryRequest):
    return answer_policy_query(payload.query.strip())


@router.get("/health")
async def policy_health():
    return {"status": "ok", "module": "policy_chat"}
