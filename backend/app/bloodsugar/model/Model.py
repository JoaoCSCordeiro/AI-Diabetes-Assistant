from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone

class BloodSugarLog(models.Model):
    """
    Represents a single blood sugar reading logged by a user.
    """
    MEAL_TYPE_CHOICES = [
        ('breakfast', 'Breakfast'),
        ('lunch', 'Lunch'),
        ('dinner', 'Dinner'),
        ('snack', 'Snack'),
    ]

    MEAL_TIME_CHOICES = [
        ('before', 'Before'),
        ('after', 'After'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='blood_sugar_logs')
    value = models.PositiveIntegerField(
        validators=[MinValueValidator(20), MaxValueValidator(600)]
    )
    meal_type = models.CharField(max_length=20, choices=MEAL_TYPE_CHOICES)
    meal_time = models.CharField(max_length=10, choices=MEAL_TIME_CHOICES)
    timestamp = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f'{self.user.username} - {self.value} mg/dL at {self.timestamp}'

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user.id,
            'value': self.value,
            'meal_type': self.meal_type,
            'meal_time': self.meal_time,
            'timestamp': self.timestamp.isoformat(),
        }
