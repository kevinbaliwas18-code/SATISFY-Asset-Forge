
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="SATISFY AI CORE",
    description="AI orchestration backend for SATISFY Asset Forge",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://kevinbaliwas18-code.github.io"
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)

@app.get("/")
async def root():
    return {
        "name": "SATISFY AI CORE",
        "version": "1.0.0",
        "status": "online",
        "ai_generation": "not_connected"
    }

@app.get("/health")
async def health():
    return {
        "ok": True,
        "service": "satisfy-ai-core"
    }

@app.get("/api/v1/status")
async def system_status():
    return {
        "engine": "SATISFY AI CORE",
        "text_to_3d": "pending",
        "image_to_3d": "pending",
        "modular_export": "pending"
    }
