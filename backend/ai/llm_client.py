"""Thin wrapper around the Google Gemini API."""
from __future__ import annotations

import json
import re

import google.generativeai as genai

from core.config import settings

genai.configure(api_key=settings.GEMINI_API_KEY)

_model = genai.GenerativeModel("gemini-3.1-flash-lite")


async def generate(prompt: str) -> str:
    """Send a prompt to Gemini and return the raw text response."""
    response = await _model.generate_content_async(prompt)
    return response.text


async def generate_json(prompt: str) -> dict | list:
    """
    Ask Gemini to return JSON. Strips markdown fences if the model wraps
    the output in ```json ... ``` blocks.
    """
    full_prompt = (
        prompt
        + "\n\nIMPORTANT: Respond ONLY with valid JSON. No explanation, no markdown fences."
    )
    raw = await generate(full_prompt)

    # Strip optional ```json fences
    clean = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw.strip(), flags=re.DOTALL)
    return json.loads(clean)