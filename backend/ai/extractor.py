"""Action item extraction via Gemini."""
from __future__ import annotations

from ai.llm_client import generate_json


ACTION_ITEMS_PROMPT = """You are a project management assistant.

Extract all action items from the meeting transcript below.
Return a JSON array of objects with these keys:
- "assignee": The person responsible (string, or null if unknown).
- "task": A clear, concise description of the task (string).
- "deadline": The mentioned deadline or due date (string, or null if none mentioned).

If no action items exist, return an empty array [].

Transcript:
\"\"\"
{transcript}
\"\"\"
"""


async def extract_action_items(transcript: str) -> list[dict]:
    """
    Returns a list of dicts:
        [{"assignee": "...", "task": "...", "deadline": "..."}, ...]
    """
    prompt = ACTION_ITEMS_PROMPT.format(transcript=transcript)
    result = await generate_json(prompt)

    if not isinstance(result, list):
        return []

    items = []
    for item in result:
        if isinstance(item, dict) and item.get("task"):
            items.append({
                "assignee": item.get("assignee"),
                "task": item["task"],
                "deadline": item.get("deadline"),
            })
    return items