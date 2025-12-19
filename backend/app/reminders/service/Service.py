from typing import List, Optional, Dict, Any
from datetime import datetime
from django.contrib.auth import get_user_model

from ..repository.Repository import ReminderRepository
from .IRepository import IReminderRepository
from .IService import IReminderService
from ..model.Model import Reminder
from ..serializer.ReminderResponse import ReminderResponse
from ..mapper.Mapper import ReminderMapper

User = get_user_model()


class ReminderService(IReminderService):
    def __init__(self, repo: IReminderRepository):
        self.repo = repo

    def _parse_time(self, time_str: str):
        if not time_str:
            return None
        # Handle various formats if needed, assuming HH:MM:SS or HH:MM
        try:
            return datetime.strptime(time_str, "%H:%M:%S").time()
        except ValueError:
            try:
                return datetime.strptime(time_str, "%H:%M").time()
            except ValueError:
                raise ValueError("Invalid time format. Use HH:MM:SS or HH:MM")

    def list_reminders(self, user: User) -> List[ReminderResponse]:
        reminders = self.repo.get_user_reminders(user)
        return [ReminderMapper.to_dto(r) for r in reminders]

    def create_reminder(
        self, user: User, title: str, notification_time: str
    ) -> ReminderResponse:
        parsed_time = self._parse_time(notification_time)
        data = {"title": title, "notification_time": parsed_time}
        reminder = self.repo.create_reminder(user, data)
        return ReminderMapper.to_dto(reminder)

    def get_reminder(self, user: User, reminder_id: int) -> Optional[ReminderResponse]:
        reminder = self.repo.get_reminder(user, reminder_id)
        if not reminder:
            return None
        return ReminderMapper.to_dto(reminder)

    def update_reminder(
        self, user: User, reminder_id: int, data: Dict[str, Any]
    ) -> Optional[ReminderResponse]:
        reminder = self.repo.get_reminder(user, reminder_id)
        if not reminder:
            return None

        # Prepare update data with parsed types
        update_data = data.copy()
        if "notification_time" in update_data:
            update_data["notification_time"] = self._parse_time(
                update_data["notification_time"]
            )

        updated_reminder = self.repo.update_reminder(reminder, update_data)
        return ReminderMapper.to_dto(updated_reminder)

    def delete_reminder(self, user: User, reminder_id: int) -> bool:
        reminder = self.repo.get_reminder(user, reminder_id)
        if not reminder:
            return False

        self.repo.delete_reminder(reminder)
        return True
