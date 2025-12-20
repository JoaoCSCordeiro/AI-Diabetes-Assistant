from pydantic import BaseModel
from datetime import datetime


class ReminderResponse(BaseModel):
    id: int
    user_id: int
    title: str
    notification_time: str
    created_at: str
    updated_at: str
