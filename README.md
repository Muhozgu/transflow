# Transflow

Transflow is a full-stack audio transcription app. The frontend records audio
from the browser, and the FastAPI backend sends it to Gemini Transcribe 1.

## Features

- Browser microphone recording
- Start, pause, resume, and stop controls
- Separate transcript for every completed recording session
- Gemini Transcribe 1 transcription
- Copy and export transcripts
- Local development proxy and production CORS configuration
- Render Blueprint for deployment

## Project structure

```text
transflow/
├── backend/          FastAPI backend
│   ├── app/
│   │   ├── main.py       API routes and upload handling
│   │   └── transcriber.py Gemini Transcribe integration
│   └── tests/
├── frontend/         React and Vite frontend
│   └── src/
├── .env.example      Local environment template
└── render.yaml       Render deployment Blueprint
```

## Requirements

- Python 3.11 or newer
- Node.js 22 or newer
- pnpm 10
- A valid Gemini API key

## Local setup

### 1. Create the environment file

From the repository root:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and replace the placeholder:

```text
GEMINI_API_KEY=your-valid-gemini-api-key
CORS_ORIGINS=http://localhost:8443,http://127.0.0.1:8443
```

Never commit `.env` or a real API key.

### 2. Start the backend

```powershell
cd backend
python -m pip install -e ".[test]"
python -m uvicorn app.main:app --reload
```

The backend runs at `http://127.0.0.1:8000`.

### 3. Start the frontend

In another terminal:

```powershell
cd frontend
pnpm install
pnpm dev
```

Open `http://localhost:8443`.

During development, Vite proxies `/v1` requests to the backend. The frontend
does not need `VITE_API_URL` for local development.

## API

### Health check

```http
GET /
```

### Transcribe audio

```http
POST /v1/transcriptions
Content-Type: multipart/form-data
```

Form field:

```text
file=<audio file>
```

Example:

```powershell
curl.exe -X POST "http://127.0.0.1:8000/v1/transcriptions" `
  -F "file=@sample.mp3;type=audio/mpeg"
```

Response:

```json
{
  "text": "Transcribed text"
}
```

The backend uploads the audio to Gemini, requests transcription with
`gemini-transcribe-1`, and deletes the uploaded Gemini file after the request.

## Testing

Run backend tests:

```powershell
cd backend
python -m pytest
```

Build the frontend:

```powershell
cd frontend
pnpm build
```

## Render deployment

The repository includes [render.yaml](render.yaml), which defines:

- `transflow-backend`: Python/FastAPI web service
- `transflow-frontend`: static Vite site

The backend uses an always-on paid plan because Render's free web-service plan
spins down after inactivity and is not suitable for a reliable production API.

### Deploy with the Blueprint

1. Push the repository to GitHub.
2. In Render, select **New → Blueprint**.
3. Select the repository.
4. Enter `GEMINI_API_KEY` when Render prompts for it.
5. Apply the Blueprint.

The Blueprint expects:

```text
Backend URL:  https://transflow-backend.onrender.com
Frontend URL: https://transflow-frontend.onrender.com
```

If your service names or URLs differ, update:

- `CORS_ORIGINS` on the backend
- `VITE_API_URL` on the frontend

### Manual frontend build command

If you create the frontend static site manually, use:

```bash
npx --yes pnpm@10.34.3 install --frozen-lockfile && npx --yes pnpm@10.34.3 build
```

Use:

```text
Root Directory: frontend
Publish Directory: dist
NODE_VERSION: 22
VITE_API_URL: https://your-backend.onrender.com
```

### Manual backend settings

Use:

```text
Root Directory: backend
Build Command: pip install .
Start Command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
Health Check: /
```

Set these backend environment variables:

```text
GEMINI_API_KEY=<your valid Gemini API key>
CORS_ORIGINS=https://your-frontend.onrender.com
```

## Current limitations

- Transcripts are stored only in browser memory and disappear after refresh.
- The API waits synchronously for Gemini to finish.
- The frontend uploads a complete recording after the user stops it.
- The backend has no authentication or usage limits.
- Render's free frontend static site is suitable for the UI, while the backend
  needs an always-on paid plan for reliable production use.

For a production version, add persistent session storage, authentication,
background transcription jobs, usage limits, and monitoring.
