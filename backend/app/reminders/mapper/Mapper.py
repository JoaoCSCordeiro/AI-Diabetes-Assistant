from ..model.Model import Reminder
from ..serializer.ReminderResponse import ReminderResponse


class ReminderMapper:
    @staticmethod
    def to_dto(reminder: Reminder) -> ReminderResponse:
        return ReminderResponse(
            id=reminder.id,
            user_id=reminder.user.id,
            title=reminder.title,
            notification_time=reminder.notification_time.strftime("%H:%M:%S"),
            created_at=reminder.created_at.isoformat(),
            updated_at=reminder.updated_at.isoformat(),
        )
