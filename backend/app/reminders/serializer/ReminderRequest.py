from pydantic import BaseModel, validator
from typing import Optional
from datetime import time, datetime


class ReminderRequest(BaseModel):
    title: str
    notification_time: str  # Accepts "HH:MM", "HH:MM:SS"

    @validator("notification_time")
    def validate_time_format(cls, v):
        try:
            # Try parsing with seconds first
            datetime.strptime(v, "%H:%M:%S")
        except ValueError:
            try:
                # Try parsing without seconds
                datetime.strptime(v, "%H:%M")
            except ValueError:
                raise ValueError("Time must be in HH:MM or HH:MM:SS format")
        return v
