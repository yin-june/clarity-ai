import uuid

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from api.deps import get_current_user
from core.database import AsyncSessionLocal, get_db
from models.user import User
from schemas.meeting import ActionItemUpdate, ActionItemOut, MeetingListItem, MeetingOut
from services.meeting_service import (
    create_meeting,
    get_meeting,
    list_meetings,
    delete_meeting,
    process_meeting,
)
from services.upload_service import upload_file

router = APIRouter(prefix="/meetings", tags=["meetings"])


# ── Upload + create ───────────────────────────────────────────────────────────

@router.post("", response_model=MeetingOut, status_code=201)
async def upload_meeting(
    background_tasks: BackgroundTasks,
    title: str = Form(...),
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Upload a transcript / PDF / audio file and kick off AI processing."""
    from schemas.meeting import MeetingCreate

    # 1. Store file, extract text
    file_url, raw_text = await upload_file(file, str(current_user.id))

    # 2. Persist meeting record
    meeting = await create_meeting(
        MeetingCreate(title=title),
        user_id=current_user.id,
        db=db,
        uploaded_file_url=file_url,
        raw_transcript=raw_text,
    )
    await db.commit()
    await db.refresh(meeting)

    # 3. Run AI pipeline in the background (separate session)
    meeting_id = meeting.id

    async def _background():
        try:
            async with AsyncSessionLocal() as bg_db:
                await process_meeting(meeting_id, bg_db)
                await bg_db.commit()
        except Exception as e:
            import traceback
            print(f"\n❌ Background task failed for meeting {meeting_id}:")
            print(traceback.format_exc())

    background_tasks.add_task(_background)

    return await get_meeting(meeting.id, current_user.id, db)


# ── List ──────────────────────────────────────────────────────────────────────

@router.get("", response_model=list[MeetingListItem])
async def get_meetings(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await list_meetings(current_user.id, db)


# ── Detail ────────────────────────────────────────────────────────────────────

@router.get("/{meeting_id}", response_model=MeetingOut)
async def get_meeting_detail(
    meeting_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await get_meeting(meeting_id, current_user.id, db)


# ── Update action item status ─────────────────────────────────────────────────

@router.patch("/{meeting_id}/action-items/{item_id}", response_model=ActionItemOut)
async def update_action_item(
    meeting_id: uuid.UUID,
    item_id: uuid.UUID,
    payload: ActionItemUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from sqlalchemy import select
    from models.meeting import ActionItem

    # Verify ownership via the parent meeting
    await get_meeting(meeting_id, current_user.id, db)

    result = await db.execute(
        select(ActionItem).where(ActionItem.id == item_id, ActionItem.meeting_id == meeting_id)
    )
    item = result.scalar_one_or_none()
    if not item:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Action item not found")

    item.status = payload.status
    await db.commit()
    await db.refresh(item)
    return item


# ── Delete ────────────────────────────────────────────────────────────────────

@router.delete("/{meeting_id}", status_code=204)
async def delete_meeting_endpoint(
    meeting_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a meeting and all related records."""
    await delete_meeting(meeting_id, current_user.id, db)
    await db.commit()