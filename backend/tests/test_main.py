from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app


def fake_transcribe(audio_path: Path, mime_type: str) -> str:
    assert audio_path.read_bytes() == b"audio"
    assert mime_type == "audio/mpeg"
    return "A transcription"


def test_root_endpoint() -> None:
    client = TestClient(create_app(transcribe=fake_transcribe))

    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {
        "message": "Transflow backend is running",
        "docs": "/docs",
        "transcriptions": "/v1/transcriptions",
    }


def test_transcription_endpoint() -> None:
    client = TestClient(create_app(transcribe=fake_transcribe))

    response = client.post(
        "/v1/transcriptions",
        files={"file": ("sample.mp3", b"audio", "audio/mpeg")},
    )

    assert response.status_code == 200
    assert response.json() == {"text": "A transcription"}


def test_rejects_non_audio() -> None:
    client = TestClient(create_app(transcribe=fake_transcribe))

    response = client.post(
        "/v1/transcriptions",
        files={"file": ("notes.txt", b"text", "text/plain")},
    )

    assert response.status_code == 415
