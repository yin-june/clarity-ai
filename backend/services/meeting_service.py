"""
Core meeting business logic:
- Create a meeting record
- Trigger AI processing (summarize + extract actions + embed)
- Query meetings for the current user
"""
from __future__ import annotations

import json
import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from ai.embeddings import embed_text
from ai.extractor import extract_action_items
from ai.summarizer import summarize_meeting
from models.meeting import (
    ActionItem,
    Decision,
    Meeting,
    MeetingEmbedding,
    MeetingStatus,
    Summary,
)
from schemas.meeting import MeetingCreate


# ── Read helpers ──────────────────────────────────────────────────────────────

def _full_load():
    """Eager-load all related data in a single query."""
    return (
        selectinload(Meeting.summary),
        selectinload(Meeting.action_items),
        selectinload(Meeting.decisions),
    )


async def get_meeting(meeting_id: uuid.UUID, user_id: uuid.UUID, db: AsyncSession) -> Meeting:
    result = await db.execute(
        select(Meeting)
        .where(Meeting.id == meeting_id, Meeting.user_id == user_id)
        .options(*_full_load())
    )
    meeting = result.scalar_one_or_none()
    if not meeting:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
    return meeting


async def list_meetings(user_id: uuid.UUID, db: AsyncSession) -> list[Meeting]:
    result = await db.execute(
        select(Meeting)
        .where(Meeting.user_id == user_id)
        .order_by(Meeting.created_at.desc())
    )
    return list(result.scalars().all())


# ── Delete ────────────────────────────────────────────────────────────────────

async def delete_meeting(meeting_id: uuid.UUID, user_id: uuid.UUID, db: AsyncSession) -> None:
    """Delete a meeting and all related records (cascade)."""
    meeting = await get_meeting(meeting_id, user_id, db)
    await db.delete(meeting)
    await db.flush()


# ── Create ────────────────────────────────────────────────────────────────────

async def create_meeting(
    payload: MeetingCreate,
    user_id: uuid.UUID,
    db: AsyncSession,
    uploaded_file_url: str | None = None,
    raw_transcript: str | None = None,
) -> Meeting:
    meeting = Meeting(
        user_id=user_id,
        title=payload.title,
        uploaded_file_url=uploaded_file_url,
        raw_transcript=raw_transcript,
        status=MeetingStatus.PENDING,
    )
    db.add(meeting)
    await db.flush()
    return meeting


# ── AI Processing Pipeline ────────────────────────────────────────────────────

async def process_meeting(meeting_id: uuid.UUID, db: AsyncSession) -> None:
    """
    Run the full AI pipeline for a meeting:
      1. Summarize + extract decisions
      2. Extract action items
      3. Generate and store embedding

    Called as a background task after upload.
    """
    # Reload the meeting (background task has its own session scope)
    result = await db.execute(select(Meeting).where(Meeting.id == meeting_id))
    meeting = result.scalar_one_or_none()
    if not meeting:
        print(f"❌ Meeting {meeting_id} not found")
        return

    print(f"Processing meeting {meeting_id}: {meeting.title}")

    # Mark as processing
    meeting.status = MeetingStatus.PROCESSING
    await db.flush()
    print(f"✓ Marked as PROCESSING")

    try:
        transcript = meeting.raw_transcript or ""
        if not transcript.strip():
            print(f"❌ No transcript found")
            meeting.status = MeetingStatus.FAILED
            await db.flush()
            return

        # 1. Summarize + decisions
        print(f"→ Summarizing...")
        summary_data = await summarize_meeting(transcript)
        print(f"✓ Got summary: {summary_data.get('summary', 'N/A')[:100]}...")

        summary = Summary(
            meeting_id=meeting.id,
            summary_text=summary_data["summary"],
            key_points=json.dumps(summary_data.get("key_points", [])),
        )
        db.add(summary)

        for decision_text in summary_data.get("decisions", []):
            db.add(Decision(meeting_id=meeting.id, decision_text=decision_text))
        
        print(f"✓ Added summary + {len(summary_data.get('decisions', []))} decisions")

        # 2. Action items
        print(f"→ Extracting action items...")
        items = await extract_action_items(transcript)
        print(f"✓ Got {len(items)} action items")
        
        for item in items:
            db.add(ActionItem(
                meeting_id=meeting.id,
                assignee=item.get("assignee"),
                task=item["task"],
                deadline=item.get("deadline"),
            ))

        # 3. Embedding (embed the summary for better semantic search quality)
        print(f"→ Generating embedding...")
        embed_input = summary_data["summary"] + " " + transcript[:1000]
        vector = embed_text(embed_input)
        db.add(MeetingEmbedding(meeting_id=meeting.id, embedding_vector=vector))
        print(f"✓ Generated embedding")

        meeting.status = MeetingStatus.DONE
        print(f"✓ Meeting processing complete!")

    except Exception as exc:
        import traceback
        print(f"❌ Processing failed: {exc}")
        print(traceback.format_exc())
        meeting.status = MeetingStatus.FAILED
        # Re-raise so the background task framework can log it
        raise exc

    finally:
        await db.flush()