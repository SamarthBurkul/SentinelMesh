"""Policy corpus loader with local-file and fallback support."""

from __future__ import annotations

from pathlib import Path


BASE_DIR = Path(__file__).resolve().parents[2]
POLICY_DIR = BASE_DIR / "data" / "policies"


FALLBACK_POLICIES = [
    {
        "id": "internal-access-control",
        "title": "Internal Access Control Standard",
        "source": "Internal Policy",
        "path": str(POLICY_DIR / "company_policy_template.txt"),
        "sections": [
            {
                "section": "Access Reviews",
                "text": (
                    "Access to finance, identity, and privileged administration systems must be reviewed "
                    "at least quarterly. Access owners are responsible for validating business need and "
                    "removing stale or excessive permissions."
                ),
            },
            {
                "section": "MFA Requirement",
                "text": (
                    "Multi-factor authentication is required for privileged accounts, remote access, "
                    "finance applications, and any workflow handling regulated or sensitive information."
                ),
            },
            {
                "section": "Least Privilege",
                "text": (
                    "Users receive the minimum access necessary to perform approved job duties. Shared "
                    "credentials and standing administrative privileges are prohibited unless formally approved."
                ),
            },
        ],
    },
    {
        "id": "incident-response-playbook",
        "title": "Incident Response and Containment Policy",
        "source": "Internal Policy",
        "path": str(POLICY_DIR / "company_policy_template.txt"),
        "sections": [
            {
                "section": "Alert Triage",
                "text": (
                    "Critical alerts must be acknowledged within 15 minutes and triaged using severity, "
                    "business impact, and confidence signals from detection systems."
                ),
            },
            {
                "section": "Credential Compromise",
                "text": (
                    "Suspected credential compromise requires session revocation, password reset, sign-in "
                    "log review, and heightened monitoring for lateral movement."
                ),
            },
            {
                "section": "Malware Containment",
                "text": (
                    "Systems suspected of malware execution must be isolated from the network until the "
                    "security team validates containment and eradication status."
                ),
            },
        ],
    },
    {
        "id": "iso-27001-alignment",
        "title": "ISO 27001 Control Summary",
        "source": "ISO 27001 Summary",
        "path": str(POLICY_DIR / "ISO_27001_summary.txt"),
        "sections": [
            {
                "section": "Access Control",
                "text": (
                    "Access rights should be provisioned, reviewed, and revoked through a controlled process. "
                    "Organizations should enforce segregation of duties and privileged access controls."
                ),
            },
            {
                "section": "Incident Management",
                "text": (
                    "Security events should be reported, assessed, responded to, and learned from through a "
                    "defined incident management process."
                ),
            },
            {
                "section": "Supplier Security",
                "text": (
                    "Organizations should define information security expectations for suppliers and monitor "
                    "third-party services that process or store sensitive data."
                ),
            },
        ],
    },
    {
        "id": "nist-csf-respond",
        "title": "NIST CSF 2.0 Respond and Recover Notes",
        "source": "NIST CSF 2.0",
        "path": str(POLICY_DIR / "NIST_CSF_2.0.pdf"),
        "sections": [
            {
                "section": "Respond",
                "text": (
                    "Response activities should prioritize analysis, containment, communication, and mitigation "
                    "to reduce the impact of cybersecurity incidents."
                ),
            },
            {
                "section": "Recover",
                "text": (
                    "Recovery plans should restore affected services, validate integrity, and feed lessons "
                    "learned back into protection and detection improvements."
                ),
            },
            {
                "section": "Govern",
                "text": (
                    "Cybersecurity policies should align with risk tolerance, legal obligations, and business "
                    "priorities, and they should be updated when major incidents expose control gaps."
                ),
            },
        ],
    },
]


def load_policy_corpus() -> list[dict]:
    """Load policy corpus with file-backed preference and fallback seed text."""

    corpus = []
    for policy in FALLBACK_POLICIES:
        sections = []
        file_path = Path(policy["path"])
        if file_path.exists() and file_path.is_file() and file_path.suffix.lower() in {".txt", ".md"}:
            raw_text = file_path.read_text(encoding="utf-8", errors="ignore").strip()
            if raw_text:
                sections = [
                    {
                        "section": "Document Body",
                        "text": raw_text,
                    }
                ]
        if not sections:
            sections = policy["sections"]

        corpus.append(
            {
                "id": policy["id"],
                "title": policy["title"],
                "source": policy["source"],
                "path": policy["path"],
                "sections": sections,
            }
        )

    return corpus
