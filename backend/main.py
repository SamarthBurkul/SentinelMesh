from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.api.routes.malware import router as malware_router


app = FastAPI(title="SentinelMesh API", version="1.0.0")

app.add_middleware(
	CORSMiddleware,
	allow_origins=["*"],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)

app.include_router(malware_router)


@app.get("/")
def root():
	return {"message": "SentinelMesh API is running", "status": "healthy"}
