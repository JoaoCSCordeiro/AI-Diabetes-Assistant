from django.db import models
from django.conf import settings
from django.utils import timezone


class Trophy(models.Model):
    REQUIREMENT_CHOICES = [
        ("blood_sugar_streak_7", "Log blood sugar 7 consecutive days"),
        ("module_completion", "Complete an educational module"),
        ("reminder_streak_5", "Respond to 5 reminders in a row"),
    ]

    code = models.CharField(max_length=64, unique=True)
    name = models.CharField(max_length=128)
    description = models.TextField()
    requirement_type = models.CharField(max_length=64, choices=REQUIREMENT_CHOICES)
    threshold = models.IntegerField(default=1)
    metadata = models.JSONField(blank=True, null=True)

    def __str__(self) -> str:
        return f"{self.name} ({self.code})"


class UserTrophy(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    trophy = models.ForeignKey(Trophy, on_delete=models.CASCADE)
    awarded_at = models.DateTimeField(default=timezone.now)

    class Meta:
        unique_together = ("user", "trophy")


class Progress(models.Model):
    """Stores progress metrics per user per requirement code."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    code = models.CharField(max_length=64)
    count = models.IntegerField(default=0)
    streak = models.IntegerField(default=0)
    last_event_date = models.DateField(blank=True, null=True)
    last_event_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        unique_together = ("user", "code")


