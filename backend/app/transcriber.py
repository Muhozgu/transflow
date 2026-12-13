from logging import getLogger
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from google import genai
from google.genai.errors import APIError

MODEL_NAME = "gemini-transcribe-1"
ROOT_DIR = Path(__file__).resolve().parents[2]
logger = getLogger(__name__)

load_dotenv(ROOT_DIR / ".env")


class GeminiError(RuntimeError):
    """A Gemini transcription request failed."""


def _api_error_message(error: APIError) -> str:
    return error.message or "Gemini rejected the request."


def transcribe_audio(
    audio_path: Path,
    mime_type: str,
    *,
    client: Any | None = None,
) -> str:
    try:
        gemini = client or genai.Client(
            http_options={"api_version": "v1beta"}
        )
        uploaded = gemini.files.upload(
            file=str(audio_path),
            config={"mime_type": mime_type},
        )
    except ValueError as exc:
        raise GeminiError("GEMINI_API_KEY is missing or invalid.") from exc
    except APIError as exc:
        raise GeminiError(
            f"Gemini could not upload the audio: {_api_error_message(exc)}"
        ) from exc

    try:
        response = gemini.interactions.create(
            model=MODEL_NAME,
            input=[
                {
                    "type": "audio",
                    "uri": uploaded.uri,
                    "mime_type": uploaded.mime_type,
                }
            ],
        )
    except APIError as exc:
        raise GeminiError(
            f"Gemini could not transcribe the audio: {_api_error_message(exc)}"
        ) from exc
    finally:
        try:
            gemini.files.delete(name=uploaded.name)
        except APIError:
            logger.warning(
                "Gemini file cleanup failed for %s",
                uploaded.name,
            )

    text = getattr(response, "output_text", None)
    if not isinstance(text, str) or not text.strip():
        raise GeminiError("Gemini returned an empty transcription.")
    return text
