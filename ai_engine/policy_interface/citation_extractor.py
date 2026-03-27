"""Helpers for formatting policy citations."""


def build_citation(policy: dict, section: dict, score: int) -> dict:
    return {
        "policy_id": policy["id"],
        "title": policy["title"],
        "source": policy["source"],
        "section": section["section"],
        "snippet": section["text"],
        "relevance": score,
        "path": policy["path"],
    }
