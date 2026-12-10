# SATISFY Asset Forge
AI-powered 3D asset creation workspace — MVP 0.1.0.

## Current MVP
- Responsive tablet-friendly dashboard
- Local `.glb` / `.gltf` import and 3D preview
- Orbit, zoom, and reset controls
- FastAPI health endpoint
- AI generation connector is intentionally marked as not connected yet

## Run frontend
Open `frontend/index.html` with a local static server. For example:
```bash
cd frontend
python -m http.server 8080
```
Then open `http://localhost:8080`.

The Three.js modules are loaded from jsDelivr, so the viewer needs an internet connection.

## Run backend
```bash
python -m venv .venv
# Activate the environment, then:
pip install -r backend/requirements.txt
uvicorn backend.app:app --reload --host 0.0.0.0 --port 8000
```
Health check: `http://localhost:8000/health`

## Important
This MVP does not generate AI models yet. It provides a working local model preview and API foundation. AI generation will be integrated only after selecting a compatible model and a reliable free/low-cost compute host.
