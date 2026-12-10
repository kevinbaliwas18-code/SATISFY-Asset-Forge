from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="SATISFY ASSET FORGE API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"name":"SATISFY ASSET FORGE","version":"0.1.0","status":"online","generation":"not_connected"}

@app.get("/health")
def health():
    return {"ok": True}
