from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
import random
import httpx
from datetime import datetime, timedelta

router = APIRouter(prefix="/vulnerabilities", tags=["Vulnerability Engine"])

NIST_API_URL = "https://services.nvd.nist.gov/rest/json/cves/2.0"

# Mock CVE Database (Fallback)
MOCK_CVES = [
    {
        "id": "CVE-2024-21626",
        "title": "Container Escape in runc",
        "severity": "CRITICAL",
        "score": 9.8,
        "affected_component": "runc (container runtime)",
        "description": "A flaw was found in runc where an attacker could trick a user into running a malicious container image, leading to a container escape and full host compromise.",
        "published_at": "2024-01-31",
        "patch_available": True,
        "patch_command": "apt-get update && apt-get install --only-upgrade runc",
        "exploit_status": "Highly Likely",
    },
    {
        "id": "CVE-2023-48795",
        "title": "Terrapin Attack (SSH)",
        "severity": "MEDIUM",
        "score": 5.9,
        "affected_component": "OpenSSH",
        "description": "The SSH protocol is vulnerable to a prefix truncation attack that allows an attacker to downgrade connection security by manipulating sequence numbers during the handshake.",
        "published_at": "2023-12-18",
        "patch_available": True,
        "patch_command": "Update OpenSSH to version 9.6 or later.",
        "exploit_status": "Proven Prototype",
    },
    {
        "id": "CVE-2024-3094",
        "title": "Backdoor in XZ Utils",
        "severity": "CRITICAL",
        "score": 10.0,
        "affected_component": "liblzma (xz-utils)",
        "description": "A malicious backdoor was discovered in the upstream xz-utils package which could lead to remote code execution on affected systems via SSH.",
        "published_at": "2024-03-29",
        "patch_available": True,
        "patch_command": "Downgrade to xz-utils 5.4 or upgrade to 5.6.1+.",
        "exploit_status": "Active (In-the-wild)",
    }
]

async def _fetch_from_nist() -> List[dict]:
    """Fetch the latest CVEs from the real NIST NVD API."""
    try:
        async with httpx.AsyncClient() as client:
            # We fetch a small batch to avoid severe rate limits without an API key
            response = await client.get(
                NIST_API_URL, 
                params={"resultsPerPage": 10}, 
                timeout=10
            )
            response.raise_for_status()
            data = response.json()
            
            cve_items = data.get("vulnerabilities", [])
            live_vulns = []
            
            for item in cve_items:
                cve = item.get("cve", {})
                cvss_data = cve.get("metrics", {}).get("cvssMetricV31", [{}])[0].get("cvssData", {})
                
                # If V3.1 isn't available, check V3.0
                if not cvss_data:
                    cvss_data = cve.get("metrics", {}).get("cvssMetricV30", [{}])[0].get("cvssData", {})

                live_vulns.append({
                    "id": cve.get("id"),
                    "title": cve.get("descriptions", [{}])[0].get("value", "No description available").split(".")[0],
                    "severity": cvss_data.get("baseSeverity", "UNKNOWN"),
                    "score": cvss_data.get("baseScore", 0.0),
                    "affected_component": "Multiple Components",
                    "description": cve.get("descriptions", [{}])[0].get("value", "N/A"),
                    "published_at": cve.get("published", "").split("T")[0],
                    "patch_available": True,
                    "patch_command": "Check vendor advisory for patches.",
                    "exploit_status": "Analyzing"
                })
            
            return live_vulns if live_vulns else MOCK_CVES
    except Exception as e:
        print(f"⚠️ NIST API Error: {e}. Falling back to mock data.")
        return MOCK_CVES

@router.get("/")
async def get_all_vulnerabilities(live: bool = Query(default=True)):
    """Fetch all known vulnerabilities, defaults to live NIST data."""
    vulns = await _fetch_from_nist() if live else MOCK_CVES
    return {
        "count": len(vulns),
        "vulnerabilities": vulns,
        "last_updated": datetime.now().isoformat(),
        "source": "NIST NVD API" if live else "Mock Data"
    }

@router.get("/summary")
async def get_vulnerability_summary(live: bool = Query(default=True)):
    """Return a summary of vulnerability statistics."""
    vulns = await _fetch_from_nist() if live else MOCK_CVES
    
    critical = len([v for v in vulns if v["severity"] == "CRITICAL"])
    high = len([v for v in vulns if v["severity"] == "HIGH"])
    medium = len([v for v in vulns if v["severity"] == "MEDIUM"])
    
    avg_score = round(sum(v["score"] for v in vulns) / len(vulns), 1) if vulns else 0
    
    return {
        "critical_count": critical,
        "high_count": high,
        "medium_count": medium,
        "low_count": len(vulns) - critical - high - medium,
        "total_count": len(vulns),
        "average_score": avg_score,
        "last_updated": datetime.now().strftime("%H:%M:%S")
    }

@router.post("/scan")
async def scan_assets(assets: List[str]):
    """Scan a list of assets (e.g., package names) and find matching CVEs."""
    vulns = await _fetch_from_nist()
    found = []
    for asset in assets:
        for cve in vulns:
            if asset.lower() in cve["description"].lower() or asset.lower() in cve["affected_component"].lower():
                found.append({
                    "asset": asset,
                    "cve": cve
                })
    
    return {
        "assets_scanned": len(assets),
        "vulnerabilities_found": len(found),
        "matches": found,
        "scan_id": f"v-{random.randint(1000, 9999)}"
    }

@router.get("/{cve_id}")
async def get_vulnerability_details(cve_id: str):
    """Fetch full details for a specific CVE ID."""
    vulns = await _fetch_from_nist()
    for v in vulns:
        if v["id"].upper() == cve_id.upper():
            return v
    raise HTTPException(status_code=404, detail="Vulnerability not found")
