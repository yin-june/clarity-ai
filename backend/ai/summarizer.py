"""Meeting summarization and decision extraction via Gemini."""
from __future__ import annotations

from ai.llm_client import generate_json


SUMMARY_PROMPT = """You are an expert meeting analyst.

Given the following meeting transcript, produce a JSON object with these keys:
- "summary": A concise 2-4 sentence paragraph summarising the whole meeting.
- "key_points": A JSON array of strings, each a short bullet-point highlight (max 6 items).
- "decisions": A JSON array of strings, each describing a clear decision that was made or approved.

Transcript:
\"\"\"
{transcript}
\"\"\"
"""


async def summarize_meeting(transcript: str) -> dict:
    """
    Returns:
        {
            "summary": "...",
            "key_points": ["...", ...],
            "decisions": ["...", ...]
        }
    """
    prompt = SUMMARY_PROMPT.format(transcript=transcript)
    result = await generate_json(prompt)

    # Defensive defaults
    return {
        "summary": result.get("summary", ""),
        "key_points": result.get("key_points", []),
        "decisions": result.get("decisions", []),
    }