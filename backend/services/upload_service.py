"""
Handles file uploads to Cloudinary and extracts raw text from
PDF / plain-text / audio files.
"""
from __future__ import annotations

import io
import tempfile
from pathlib import Path

import cloudinary
import cloudinary.uploader
from fastapi import UploadFile, HTTPException, status

from core.config import settings

# Configure Cloudinary once
cloudinary.config(
    cloud_name=settings.CLOUDINARY_CLOUD_NAME,
    api_key=settings.CLOUDINARY_API_KEY,
    api_secret=settings.CLOUDINARY_API_SECRET,
    secure=True,
)

ALLOWED_TYPES = {
    "text/plain",
    "application/pdf",
    "audio/mpeg",
    "audio/mp4",
    "audio/wav",
    "audio/webm",
}

MAX_FILE_SIZE_MB = 25


async def upload_file(file: UploadFile, user_id: str) -> tuple[str, str | None]:
    """
    Upload *file* to Cloudinary.

    Returns:
        (public_url, extracted_text | None)
        extracted_text is filled for text/PDF uploads; None for audio.
    """
    # ── Validation ─────────────────────────────────────────────────────────
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported file type: {file.content_type}. Allowed: {', '.join(ALLOWED_TYPES)}",
        )

    content = await file.read()
    size_mb = len(content) / (1024 * 1024)
    if size_mb > MAX_FILE_SIZE_MB:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds {MAX_FILE_SIZE_MB} MB limit.",
        )

    # ── Cloudinary upload ──────────────────────────────────────────────────
    resource_type = "raw" if file.content_type != "audio/mpeg" else "video"
    result = cloudinary.uploader.upload(
        content,
        folder=f"clarity-ai/{user_id}",
        resource_type=resource_type,
        public_id=Path(file.filename or "upload").stem,
        overwrite=False,
    )
    url: str = result["secure_url"]

    # ── Text extraction ────────────────────────────────────────────────────
    extracted_text: str | None = None
    if file.content_type == "text/plain":
        extracted_text = content.decode("utf-8", errors="ignore")

    elif file.content_type == "application/pdf":
        extracted_text = _extract_pdf_text(content)

    # Audio files: transcript comes from a separate Whisper/Gemini step (future)

    return url, extracted_text


def _extract_pdf_text(content: bytes) -> str:
    """Extract plain text from a PDF byte string using pypdf."""
    try:
        import pypdf  # optional dependency
        reader = pypdf.PdfReader(io.BytesIO(content))
        pages = [page.extract_text() or "" for page in reader.pages]
        return "\n".join(pages)
    except ImportError:
        return ""
    except Exception:
        return ""