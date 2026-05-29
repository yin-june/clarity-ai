import uuid
from datetime import datetime

from pydantic import BaseModel, Field

from models.meeting import ActionItemStatus, MeetingStatus


# ── Action Items ──────────────────────────────────────────────────────────────

class ActionItemOut(BaseModel):
    id: uuid.UUID
    assignee: str | None
    task: str
    deadline: str | None
    status: ActionItemStatus

    model_config = {"from_attributes": True}


class ActionItemUpdate(BaseModel):
    status: ActionItemStatus


# ── Decisions ─────────────────────────────────────────────────────────────────

class DecisionOut(BaseModel):
    id: uuid.UUID
    decision_text: str

    model_config = {"from_attributes": True}


# ── Summary ───────────────────────────────────────────────────────────────────

class SummaryOut(BaseModel):
    id: uuid.UUID
    summary_text: str
    key_points: list[str] | None = None

    model_config = {"from_attributes": True}


# ── Meeting ───────────────────────────────────────────────────────────────────

class MeetingCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)


class MeetingOut(BaseModel):
    id: uuid.UUID
    title: str
    status: MeetingStatus
    uploaded_file_url: str | None
    created_at: datetime
    summary: SummaryOut | None = None
    action_items: list[ActionItemOut] = []
    decisions: list[DecisionOut] = []

    model_config = {"from_attributes": True}


class MeetingListItem(BaseModel):
    id: uuid.UUID
    title: str
    status: MeetingStatus
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Semantic search ───────────────────────────────────────────────────────────

class SearchQuery(BaseModel):
    query: str = Field(..., min_length=1)
    limit: int = Field(default=5, ge=1, le=20)


class SearchResult(BaseModel):
    meeting: MeetingListItem
    score: float