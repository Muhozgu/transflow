# Transflow backend

A small FastAPI backend for Gemini Transcribe 1.

## Setup

```powershell
cd backend
python -m pip install -e ".[test]"
uvicorn app.main:app --reload
```

The backend loads `GEMINI_API_KEY` and `CORS_ORIGINS` from the repository-root
`.env` file. Copy `.env.example` to `.env` for local development.

## Run the frontend

In a second terminal:

```powershell
cd frontend
pnpm install
pnpm dev
```

The Vite development server runs on port 8443 and proxies `/v1` requests to
the backend on port 8000. Open `http://localhost:8443`.

For a production frontend, set `VITE_API_URL` to the backend origin before
building:

```powershell
$env:VITE_API_URL = "https://api.example.com"
pnpm build
```

Render's frontend build command runs pnpm through `npx` instead of using
Corepack, avoiding Corepack's read-only `/usr/bin` shim error.

For a manually-created Render static site, set `NODE_VERSION=22` or `NODE_VERSION=24`
and use the same `npx` build command.

Add the frontend origin to `CORS_ORIGINS` in the repository-root `.env` when
using a separate backend origin.

## Endpoint

`POST /v1/transcriptions` accepts an audio file as `multipart/form-data`.

Example:

```powershell
curl.exe -X POST "http://localhost:8000/v1/transcriptions" `
  -F "file=@sample.mp3;type=audio/mpeg"
```

The response contains the transcript:

```json
{
  "text": "Transcribed text"
}
```

## Deploy to Render

The repository includes a Render Blueprint at `render.yaml`. It creates:

- `transflow-backend`: an always-on Python web service
- `transflow-frontend`: a static frontend service

The backend uses a paid `0.5c-512mb` plan because Render's free web-service
plan spins down when idle and is not intended for production. The static
frontend remains free.

In the Render dashboard:

1. Create a new Blueprint and select this repository.
2. Enter the Gemini API key when Render asks for `GEMINI_API_KEY`.
3. Apply the Blueprint.

The Blueprint uses these public service URLs:

- Backend: `https://transflow-backend.onrender.com`
- Frontend: `https://transflow-frontend.onrender.com`

If either service name is changed in Render, update `CORS_ORIGINS` and
`VITE_API_URL` in `render.yaml` to match the new URLs.

