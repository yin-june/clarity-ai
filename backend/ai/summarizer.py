"""Meeting summarization and decision extraction via Gemini."""
from __future__ import annotations

from ai.llm_client import generate_json


SUMMARY_PROMPT = """You are an expert meeting analyst. Your task is to analyze a meeting transcript and extract structured insights.

IMPORTANT: You MUST respond with ONLY valid JSON (no markdown, no code blocks, no extra text).

Analyze the meeting transcript below and produce a JSON object with exactly these keys:

{{
  "summary": "<A concise 2-4 sentence paragraph that objectively summarizes the entire meeting. Be specific about topics discussed.>",
  "key_points": [
    "<Short highlight or insight from the meeting (8-15 words)>",
    "<Another key point>",
    "<etc. - aim for 4-6 points, max 8>"
  ],
  "decisions": [
    "<A clear decision, action, or approval that was made or confirmed (one per item)>",
    "<Another decision>",
    "<etc. - include only explicit decisions, not general discussion points>"
  ]
}}

RULES:
1. Return ONLY the JSON object. No markdown formatting, no code fences, no explanations.
2. All strings must use double quotes and be valid JSON (escape backslashes and quotes as needed).
3. key_points and decisions must be JSON arrays of strings, never nested objects.
4. If no key points exist, return an empty array: []
5. If no decisions were made, return an empty array: []
6. Each string should be concise but complete (1-2 sentences max).
7. Accuracy over quantity: only include points/decisions you're confident about.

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