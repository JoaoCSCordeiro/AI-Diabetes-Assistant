from django.db.models import QuerySet
from typing import Optional
from django.contrib.auth import get_user_model

from ..model.Model import Reminder
from ..service.IRepository import IReminderRepository

User = get_user_model()


class ReminderRepository(IReminderRepository):
    def get_user_reminders(self, user: User) -> QuerySet[Reminder]:
        return Reminder.objects.filter(user=user)

    def get_reminder(self, user: User, reminder_id: int) -> Optional[Reminder]:
        try:
            return Reminder.objects.get(pk=reminder_id, user=user)
        except Reminder.DoesNotExist:
            return None

    def create_reminder(self, user: User, data: dict) -> Reminder:
        return Reminder.objects.create(user=user, **data)

    def update_reminder(self, reminder: Reminder, data: dict) -> Reminder:
        allowed_fields = {
            field.name
            for field in reminder._meta.get_fields()
            if getattr(field, "editable", False)
            and not field.auto_created
            and not getattr(field, "many_to_many", False)
            and not getattr(field, "primary_key", False)
        }

        for key, value in data.items():
            if key in allowed_fields:
                setattr(reminder, key, value)
        reminder.save()
        return reminder

    def delete_reminder(self, reminder: Reminder) -> None:
        reminder.delete()
