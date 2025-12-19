from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from django.contrib.auth import get_user_model
from ..serializer.ReminderResponse import ReminderResponse

User = get_user_model()


class IReminderService(ABC):
    @abstractmethod
    def list_reminders(self, user: User) -> List[ReminderResponse]:
        pass

    @abstractmethod
    def create_reminder(
        self, user: User, title: str, notification_time: str
    ) -> ReminderResponse:
        pass

    @abstractmethod
    def get_reminder(self, user: User, reminder_id: int) -> Optional[ReminderResponse]:
        pass

    @abstractmethod
    def update_reminder(
        self, user: User, reminder_id: int, data: Dict[str, Any]
    ) -> Optional[ReminderResponse]:
        pass

    @abstractmethod
    def delete_reminder(self, user: User, reminder_id: int) -> bool:
        pass
