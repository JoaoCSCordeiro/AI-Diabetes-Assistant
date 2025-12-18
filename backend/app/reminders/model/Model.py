from django.db import models
from django.conf import settings
from django.utils import timezone
from .value_object.Title import Title
from .value_object.NotificationTime import NotificationTime


class Reminder(models.Model):
    """
    Represents a user-specific reminder.
    """

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reminders"
    )
    title = models.CharField(max_length=255)
    notification_time = models.TimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["notification_time"]
        app_label = "reminders"

    def clean(self):
        Title(self.title)
        NotificationTime(self.notification_time)

    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.user.username} - {self.title} at {self.notification_time}"
