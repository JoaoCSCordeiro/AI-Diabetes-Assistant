from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

DIABETES_TYPE_CHOICES = [
    ('type1', 'Type 1 Diabetes'),
    ('type2', 'Type 2 Diabetes'),
    ('gestational', 'Gestational Diabetes'),
    ('other', 'Other'),
]


class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    diabetes_type = models.CharField(
        max_length=20,
        choices=DIABETES_TYPE_CHOICES,
        blank=True,
        null=True
    )
    insulin_routine = models.TextField(blank=True, null=True, help_text="Description of insulin routine and schedule")
    health_goals = models.TextField(blank=True, null=True, help_text="Personal health goals and objectives")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]
        verbose_name = "Profile"
        verbose_name_plural = "Profiles"

    def __str__(self) -> str:
        return f"Profile for {self.user.username}"

