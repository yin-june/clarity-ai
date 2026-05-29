"""
Semantic search over meeting embeddings using pgvector cosine distance.
"""
from __future__ import annotations

import uuid

from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from ai.embeddings import embed_text
from models.meeting import Meeting, MeetingEmbedding
from schemas.meeting import SearchResult, MeetingListItem


async def semantic_search(
    query: str,
    user_id: uuid.UUID,
    db: AsyncSession,
    limit: int = 5,
) -> list[SearchResult]:
    """
    Convert *query* to an embedding, then find the *limit* most similar
    meetings belonging to *user_id* using cosine similarity.
    """
    query_vector = embed_text(query)

    # pgvector <=> operator = cosine distance (0 = identical, 2 = opposite)
    # We select meetings owned by this user only.
    stmt = (
        select(
            Meeting,
            (1 - MeetingEmbedding.embedding_vector.cosine_distance(query_vector)).label("score"),
        )
        .join(MeetingEmbedding, MeetingEmbedding.meeting_id == Meeting.id)
        .where(Meeting.user_id == user_id)
        .order_by(text("score DESC"))
        .limit(limit)
    )

    rows = await db.execute(stmt)

    results: list[SearchResult] = []
    for meeting, score in rows:
        results.append(
            SearchResult(
                meeting=MeetingListItem.model_validate(meeting),
                score=round(float(score), 4),
            )
        )
    return results