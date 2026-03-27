"""Simple retrieval-and-response engine for Policy Chat."""

from __future__ import annotations

from collections import Counter

from .citation_extractor import build_citation
from .policy_loader import load_policy_corpus


KEYWORDS_TO_CONTROLS = {
    "mfa": "Identity Assurance",
    "access": "Access Control",
    "phishing": "Email Security",
    "malware": "Endpoint Containment",
    "incident": "Incident Response",
    "alert": "Triage and Escalation",
    "vendor": "Supplier Security",
    "third-party": "Supplier Security",
    "patch": "Vulnerability Management",
    "red team": "Control Validation",
}


def _tokenize(text: str) -> list[str]:
    normalized = (
        text.lower()
        .replace("?", " ")
        .replace(",", " ")
        .replace(".", " ")
        .replace("/", " ")
        .replace("-", " ")
    )
    return [token for token in normalized.split() if len(token) > 2]


def _search_sections(query: str) -> list[dict]:
    tokens = _tokenize(query)
    token_counter = Counter(tokens)
    corpus = load_policy_corpus()
    matches = []

    for policy in corpus:
      for section in policy["sections"]:
        haystack = f"{policy['title']} {section['section']} {section['text']}".lower()
        score = sum(weight for token, weight in token_counter.items() if token in haystack)
        if score > 0:
            matches.append(build_citation(policy, section, min(99, 50 + score * 9)))

    matches.sort(key=lambda item: item["relevance"], reverse=True)
    return matches[:3]


def _related_controls(query: str, citations: list[dict]) -> list[str]:
    lowered = query.lower()
    controls = []

    for keyword, control in KEYWORDS_TO_CONTROLS.items():
        if keyword in lowered and control not in controls:
            controls.append(control)

    for citation in citations:
        title = citation["title"].lower()
        if "incident" in title and "Incident Response" not in controls:
            controls.append("Incident Response")
        if "access" in title and "Access Control" not in controls:
            controls.append("Access Control")

    return controls[:4] or ["Policy Governance", "Evidence and Review"]


def _recommended_actions(query: str, citations: list[dict]) -> list[str]:
    lowered = query.lower()
    actions = []

    if "phishing" in lowered or "credential" in lowered:
        actions.extend(
            [
                "Reset impacted credentials and review suspicious sign-in activity.",
                "Map the alert to the credential compromise response policy.",
            ]
        )
    if "malware" in lowered:
        actions.extend(
            [
                "Isolate the affected host and document containment steps.",
                "Confirm eradication evidence before restoring the system.",
            ]
        )
    if "policy" in lowered or "draft" in lowered:
        actions.append("Turn the answer into a draft policy clause for stakeholder review.")

    if not actions:
        actions.extend(
            [
                "Review the cited sections with the control owner.",
                "Capture any missing control language as a policy gap.",
            ]
        )

    if citations and len(actions) < 3:
        actions.append(f"Use {citations[0]['title']} as the primary source for follow-up.")

    return actions[:3]


def _draft_text(query: str, citations: list[dict]) -> str:
    topic = query.strip().rstrip("?")
    lead = citations[0]["title"] if citations else "internal policy requirements"
    return (
        f"Draft Policy Language: {topic}. The organization shall maintain controls aligned with "
        f"{lead}, require documented ownership, and retain evidence of review, enforcement, and "
        f"exception handling for audit readiness."
    )


def answer_policy_query(query: str) -> dict:
    citations = _search_sections(query)
    if not citations:
        return {
            "answer": "I could not find a strong policy match in the current corpus. Try asking about access control, incident response, phishing, malware, or supplier security.",
            "citations": [],
            "confidence": 28,
            "related_controls": ["Policy Governance"],
            "recommended_actions": ["Expand the policy corpus with more internal source material."],
            "draft_text": _draft_text(query, []),
        }

    primary = citations[0]
    answer = (
        f"Based on {primary['title']}, the strongest guidance is: {primary['snippet']} "
        f"This is most relevant to the {primary['section']} section."
    )

    confidence = min(95, int(sum(item["relevance"] for item in citations) / len(citations)))
    return {
        "answer": answer,
        "citations": citations,
        "confidence": confidence,
        "related_controls": _related_controls(query, citations),
        "recommended_actions": _recommended_actions(query, citations),
        "draft_text": _draft_text(query, citations),
    }
