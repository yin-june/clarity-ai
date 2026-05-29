from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from api.deps import get_current_user
from core.database import get_db
from models.user import User
from schemas.meeting import SearchQuery, SearchResult
from services.search_service import semantic_search

router = APIRouter(prefix="/search", tags=["search"])


@router.post("", response_model=list[SearchResult])
async def search_meetings(
    payload: SearchQuery,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Semantically search your meetings using natural language."""
    return await semantic_search(payload.query, current_user.id, db, limit=payload.limit)