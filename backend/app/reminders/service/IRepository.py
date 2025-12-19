from abc import ABC, abstractmethod
from typing import Optional, List, Dict, Any
from django.db.models import QuerySet
from ..model.Model import Reminder
from django.contrib.auth import get_user_model

User = get_user_model()


class IReminderRepository(ABC):
    @abstractmethod
    def get_user_reminders(self, user: User) -> QuerySet[Reminder]:
        pass

    @abstractmethod
    def get_reminder(self, user: User, reminder_id: int) -> Optional[Reminder]:
        pass

    @abstractmethod
    def create_reminder(self, user: User, data: dict) -> Reminder:
        pass

    @abstractmethod
    def update_reminder(self, reminder: Reminder, data: dict) -> Reminder:
        pass

    @abstractmethod
    def delete_reminder(self, reminder: Reminder) -> None:
        pass
