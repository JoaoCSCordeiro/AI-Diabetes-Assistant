from django.db import models
from django.core.exceptions import ValidationError
from django.contrib.auth import get_user_model
from datetime import date

from .validators import (
    DIABETES_TYPE_CHOICES,
    GENDER_CHOICES,
    ACTIVITY_LEVEL_CHOICES,
    HEALTH_GOAL_CATEGORY_CHOICES,
    DiabetesType,
    InsulinRoutine,
    HealthGoalCategory,
    HealthGoalsOther,
    BirthDate,
    Gender,
    WeightKg,
    HeightCm,
    DateOfDiagnosis,
    ActivityLevel,
    OtherMedications,
    OtherHealthConditions,
)

User = get_user_model()


class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    diabetes_type = models.CharField(
        max_length=20,
        choices=DIABETES_TYPE_CHOICES,
        blank=True,
        null=True
    )
    insulin_routine = models.TextField(blank=True, null=True, help_text="Description of insulin routine and schedule")
    health_goal_category = models.CharField(
        max_length=30,
        choices=HEALTH_GOAL_CATEGORY_CHOICES,
        blank=True,
        null=True,
        help_text="Category of health goal"
    )
    health_goals_other = models.TextField(
        blank=True, 
        null=True, 
        help_text="Custom health goal description (only used when category is 'other')"
    )
    # Personal information for recommendations
    birth_date = models.DateField(blank=True, null=True, help_text="Date of birth")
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

    @property
    def age(self):
        """Calculate age from birth_date."""
        if self.birth_date is None:
            return None
        today = date.today()
        age = today.year - self.birth_date.year - ((today.month, today.day) < (self.birth_date.month, self.birth_date.day))
        return age

    def clean(self):
        """Validate all profile attributes using their respective classes."""
        super().clean()
        
        if self.diabetes_type is not None:
            self.diabetes_type = DiabetesType.validate(self.diabetes_type)
        
        if self.insulin_routine is not None:
            self.insulin_routine = InsulinRoutine.validate(self.insulin_routine)
        
        if self.health_goal_category is not None:
            self.health_goal_category = HealthGoalCategory.validate(self.health_goal_category)
        
        if self.health_goals_other is not None:
            self.health_goals_other = HealthGoalsOther.validate(self.health_goals_other)
        
        # Validate that health_goals_other is provided when category is 'other'
        if self.health_goal_category == 'other' and not self.health_goals_other:
            raise ValidationError("health_goals_other is required when health_goal_category is 'other'")
        
        # Validate that health_goals_other is not provided when category is not 'other'
        if self.health_goal_category and self.health_goal_category != 'other' and self.health_goals_other:
            raise ValidationError("health_goals_other should only be provided when health_goal_category is 'other'")
        
        if self.birth_date is not None:
            self.birth_date = BirthDate.validate(self.birth_date)
        
        if self.gender is not None:
            self.gender = Gender.validate(self.gender)
        
        if self.weight_kg is not None:
            self.weight_kg = WeightKg.validate(self.weight_kg)
        
        if self.height_cm is not None:
            self.height_cm = HeightCm.validate(self.height_cm)
        
        if self.date_of_diagnosis is not None:
            self.date_of_diagnosis = DateOfDiagnosis.validate(self.date_of_diagnosis, birth_date=self.birth_date)
        
        if self.activity_level is not None:
            self.activity_level = ActivityLevel.validate(self.activity_level)
        
        if self.other_medications is not None:
            self.other_medications = OtherMedications.validate(self.other_medications)
        
        if self.other_health_conditions is not None:
            self.other_health_conditions = OtherHealthConditions.validate(self.other_health_conditions)

    def save(self, *args, **kwargs):
        """Override save to call clean() for validation."""
        self.full_clean()  
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"Profile for {self.user.username}"

