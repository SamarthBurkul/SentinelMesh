from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# 🔧 Fix import path (important for your structure)
import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Import routers
from backend.api.routes.malware import router as malware_router
from backend.api.routes.phishing import router as phishing_router
from backend.api.routes.dashboard import router as dashboard_router
from backend.api.routes.alerts import router as alerts_router
from backend.api.routes.honeypot import router as honeypot_router
from backend.api.routes.red_team import router as red_team_router
from backend.api.routes.policy import router as policy_router
from backend.api.routes.vulnerabilities import router as vulnerabilities_router


# Create FastAPI app
app = FastAPI(
    title="SentinelMesh API",
    version="1.0.0",
    description="Cybersecurity API for threat detection and monitoring"
)


# Enable CORS (Frontend ↔ Backend connection)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # ⚠️ change in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Include all route modules
app.include_router(malware_router)
app.include_router(phishing_router)
app.include_router(dashboard_router)
app.include_router(alerts_router)
app.include_router(honeypot_router)
app.include_router(red_team_router)
app.include_router(policy_router)
app.include_router(vulnerabilities_router)


# Root endpoint
@app.get("/")
def root():
    return {
        "message": "SentinelMesh API is running",
        "status": "healthy"
    }


# Health check endpoint
@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "SentinelMesh Backend"
    }
