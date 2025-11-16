from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

DIABETES_TYPE_CHOICES = [
    ('type1', 'Type 1 Diabetes'),
    ('type2', 'Type 2 Diabetes'),
    ('gestational', 'Gestational Diabetes'),
    ('other', 'Other'),
]

GENDER_CHOICES = [
    ('male', 'Male'),
    ('female', 'Female'),
    ('other', 'Other'),
    ('prefer_not_to_say', 'Prefer not to say'),
]

ACTIVITY_LEVEL_CHOICES = [
    ('sedentary', 'Sedentary (little or no exercise)'),
    ('light', 'Light (exercise 1-3 days/week)'),
    ('moderate', 'Moderate (exercise 3-5 days/week)'),
    ('active', 'Active (exercise 6-7 days/week)'),
    ('very_active', 'Very Active (hard exercise daily)'),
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
    # Personal information for recommendations
    age = models.IntegerField(blank=True, null=True, help_text="Age in years")
    gender = models.CharField(
        max_length=20,
        choices=GENDER_CHOICES,
        blank=True,
        null=True,
        help_text="Gender"
    )
    weight_kg = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        blank=True,
        null=True,
        help_text="Weight in kilograms"
    )
    height_cm = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        blank=True,
        null=True,
        help_text="Height in centimeters"
    )
    date_of_diagnosis = models.DateField(blank=True, null=True, help_text="Date when diabetes was diagnosed")
    activity_level = models.CharField(
        max_length=20,
        choices=ACTIVITY_LEVEL_CHOICES,
        blank=True,
        null=True,
        help_text="Physical activity level"
    )
    other_medications = models.TextField(blank=True, null=True, help_text="Other medications besides insulin")
    other_health_conditions = models.TextField(blank=True, null=True, help_text="Other health conditions or comorbidities")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]
        verbose_name = "Profile"
        verbose_name_plural = "Profiles"

    def __str__(self) -> str:
        return f"Profile for {self.user.username}"

