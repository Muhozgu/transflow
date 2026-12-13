import os
from pathlib import Path
from tempfile import NamedTemporaryFile
from typing import Callable

from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from starlette.concurrency import run_in_threadpool

from .transcriber import GeminiError, transcribe_audio

TranscribeFunction = Callable[[Path, str], str]


async def save_upload(upload: UploadFile) -> Path:
    suffix = Path(upload.filename or "").suffix
    temp = NamedTemporaryFile(delete=False, suffix=suffix)
    path = Path(temp.name)

    try:
        while chunk := await upload.read(1024 * 1024):
            temp.write(chunk)
    finally:
        temp.close()

    return path


def create_app(transcribe: TranscribeFunction = transcribe_audio) -> FastAPI:
    app = FastAPI(title="Transflow Backend")
    origins = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:8443,http://127.0.0.1:8443",
        ).split(",")
        if origin.strip()
    ]
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_methods=["POST", "GET"],
        allow_headers=["*"],
    )

    @app.get("/")
    async def root() -> dict[str, str]:
        return {
            "message": "Transflow backend is running",
            "docs": "/docs",
            "transcriptions": "/v1/transcriptions",
        }

    @app.post("/v1/transcriptions")
    async def transcriptions(file: UploadFile) -> dict[str, str]:
        if not file.content_type or not file.content_type.startswith("audio/"):
            raise HTTPException(
                status_code=415,
                detail="Upload an audio file.",
            )

        audio_path = await save_upload(file)
        try:
            text = await run_in_threadpool(
                transcribe,
                audio_path,
                file.content_type,
            )
        except GeminiError as exc:
            raise HTTPException(status_code=502, detail=str(exc)) from exc
        finally:
            audio_path.unlink(missing_ok=True)

        return {"text": text}

    return app


app = create_app()
