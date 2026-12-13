from pathlib import Path
from types import SimpleNamespace

import pytest
from google.genai.errors import APIError

from app.transcriber import GeminiError, transcribe_audio


class FakeFiles:
    def __init__(self) -> None:
        self.deleted_name: str | None = None

    def upload(self, **_: object) -> SimpleNamespace:
        return SimpleNamespace(
            name="files/audio-1",
            uri="https://example.test/files/audio-1",
            mime_type="audio/mpeg",
        )

    def delete(self, *, name: str) -> None:
        self.deleted_name = name


class FakeInteractions:
    def create(self, **_: object) -> SimpleNamespace:
        return SimpleNamespace(output_text="Hello.")


class FakeClient:
    def __init__(self) -> None:
        self.files = FakeFiles()
        self.interactions = FakeInteractions()


def test_transcribe_audio(tmp_path: Path) -> None:
    audio_path = tmp_path / "sample.mp3"
    audio_path.write_bytes(b"audio")
    client = FakeClient()

    text = transcribe_audio(
        audio_path,
        "audio/mpeg",
        client=client,
    )

    assert text == "Hello."
    assert client.files.deleted_name == "files/audio-1"


def test_empty_transcription(tmp_path: Path) -> None:
    audio_path = tmp_path / "sample.mp3"
    audio_path.write_bytes(b"audio")
    client = FakeClient()
    client.interactions.create = lambda **_: SimpleNamespace(output_text="")

    with pytest.raises(GeminiError, match="empty transcription"):
        transcribe_audio(
            audio_path,
            "audio/mpeg",
            client=client,
        )


def test_api_error_message_is_included(tmp_path: Path) -> None:
    audio_path = tmp_path / "sample.mp3"
    audio_path.write_bytes(b"audio")
    client = FakeClient()

    def fail_upload(**_: object) -> None:
        raise APIError(
            400,
            {
                "error": {
                    "message": "API key not valid.",
                    "status": "INVALID_ARGUMENT",
                }
            },
        )

    client.files.upload = fail_upload

    with pytest.raises(GeminiError, match="API key not valid"):
        transcribe_audio(
            audio_path,
            "audio/mpeg",
            client=client,
        )
