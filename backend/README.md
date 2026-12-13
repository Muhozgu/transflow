# Transflow backend

A small FastAPI backend for Gemini Transcribe 1.

## Setup

```powershell
cd backend
python -m pip install -e ".[test]"
uvicorn app.main:app --reload
```

The backend loads `GEMINI_API_KEY` from the repository-root `.env` file.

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

