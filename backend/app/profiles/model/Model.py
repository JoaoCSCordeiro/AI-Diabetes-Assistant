from django.db import models
from django.core.exceptions import ValidationError
from django.contrib.auth import get_user_model
from decimal import Decimal
from datetime import date, datetime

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


class BaseAttribute:
    """Base class for all profile attribute validators."""
    
    @classmethod
    def validate(cls, value):
        """Validate and return the cleaned value. Raises ValidationError if invalid."""
        if value is None:
            return None
        return cls._validate_impl(value)
    
    @classmethod
    def _validate_impl(cls, value):
        """Override this method in subclasses to implement validation logic."""
        return value


class DiabetesType(BaseAttribute):
    """Validates diabetes type attribute."""
    
    VALID_CHOICES = [choice[0] for choice in DIABETES_TYPE_CHOICES]
    MAX_LENGTH = 20
    
    @classmethod
    def _validate_impl(cls, value):
        if not isinstance(value, str):
            raise ValidationError(f"Diabetes type must be a string, got {type(value).__name__}")
        
        if len(value) > cls.MAX_LENGTH:
            raise ValidationError(f"Diabetes type must be at most {cls.MAX_LENGTH} characters long")
        
        if value not in cls.VALID_CHOICES:
            raise ValidationError(
                f"Diabetes type must be one of {cls.VALID_CHOICES}, got '{value}'"
            )
        
        return value


class InsulinRoutine(BaseAttribute):
    """Validates insulin routine attribute."""
    
    MAX_LENGTH = 5000 
    
    @classmethod
    def _validate_impl(cls, value):
        if not isinstance(value, str):
            raise ValidationError(f"Insulin routine must be a string, got {type(value).__name__}")
        
        if len(value) > cls.MAX_LENGTH:
            raise ValidationError(
                f"Insulin routine must be at most {cls.MAX_LENGTH} characters long"
            )
        
        value = value.strip()
        
        if len(value) == 0:
            return None
        
        return value


class HealthGoals(BaseAttribute):
    """Validates health goals attribute."""
    
    MAX_LENGTH = 5000  
    
    @classmethod
    def _validate_impl(cls, value):
        if not isinstance(value, str):
            raise ValidationError(f"Health goals must be a string, got {type(value).__name__}")
        
        if len(value) > cls.MAX_LENGTH:
            raise ValidationError(
                f"Health goals must be at most {cls.MAX_LENGTH} characters long"
            )
        
        value = value.strip()
        
        if len(value) == 0:
            return None
        
        return value


class BirthDate(BaseAttribute):
    """Validates birth date attribute."""
    
    MIN_DATE = date(1910, 1, 1)
    MAX_DATE = date.today()
    
    @classmethod
    def _validate_impl(cls, value):
        if isinstance(value, str):
            try:
                value = datetime.fromisoformat(value).date()
            except (ValueError, AttributeError):
                raise ValidationError(
                    f"Birth date must be in YYYY-MM-DD format, got '{value}'"
                )
        elif isinstance(value, datetime):
            value = value.date()
        elif not isinstance(value, date):
            raise ValidationError(
                f"Birth date must be a date, got {type(value).__name__}"
            )
        
        if value > cls.MAX_DATE:
            raise ValidationError(
                f"Birth date cannot be in the future"
            )
        
        if value < cls.MIN_DATE:
            raise ValidationError(
                f"Birth date must be after {cls.MIN_DATE}"
            )
        
        return value


class Gender(BaseAttribute):
    """Validates gender attribute."""
    
    VALID_CHOICES = [choice[0] for choice in GENDER_CHOICES]
    MAX_LENGTH = 20
    
    @classmethod
    def _validate_impl(cls, value):
        if not isinstance(value, str):
            raise ValidationError(f"Gender must be a string, got {type(value).__name__}")
        
        if len(value) > cls.MAX_LENGTH:
            raise ValidationError(f"Gender must be at most {cls.MAX_LENGTH} characters long")
        
        if value not in cls.VALID_CHOICES:
            raise ValidationError(
                f"Gender must be one of {cls.VALID_CHOICES}, got '{value}'"
            )
        
        return value


class WeightKg(BaseAttribute):
    """Validates weight in kilograms attribute."""
    
    MIN_WEIGHT = Decimal('2.00')  
    MAX_WEIGHT = Decimal('500.00')  
    
    @classmethod
    def _validate_impl(cls, value):
        if isinstance(value, (int, float)):
            value = Decimal(str(value))
        elif not isinstance(value, Decimal):
            try:
                value = Decimal(str(value))
            except (ValueError, TypeError):
                raise ValidationError(
                    f"Weight must be a decimal number, got {type(value).__name__}"
                )
        
        if value < cls.MIN_WEIGHT:
            raise ValidationError(
                f"Weight must be at least {cls.MIN_WEIGHT} kg"
            )
        
        if value > cls.MAX_WEIGHT:
            raise ValidationError(
                f"Weight must be at most {cls.MAX_WEIGHT} kg"
            )
        
        return value.quantize(Decimal('0.01'))


class HeightCm(BaseAttribute):
    """Validates height in centimeters attribute."""
    
    MIN_HEIGHT = Decimal('40.00')  
    MAX_HEIGHT = Decimal('230.00')  
    
    @classmethod
    def _validate_impl(cls, value):
        if isinstance(value, (int, float)):
            value = Decimal(str(value))
        elif not isinstance(value, Decimal):
            try:
                value = Decimal(str(value))
            except (ValueError, TypeError):
                raise ValidationError(
                    f"Height must be a decimal number, got {type(value).__name__}"
                )
        
        if value < cls.MIN_HEIGHT:
            raise ValidationError(
                f"Height must be at least {cls.MIN_HEIGHT} cm"
            )
        
        if value > cls.MAX_HEIGHT:
            raise ValidationError(
                f"Height must be at most {cls.MAX_HEIGHT} cm"
            )
        
        
        return value.quantize(Decimal('0.01'))


class DateOfDiagnosis(BaseAttribute):
    """Validates date of diagnosis attribute."""
    
    MIN_DATE = date(1900, 1, 1)  
    
    @classmethod
    def validate(cls, value, birth_date=None):
        """Validate and return the cleaned value. Raises ValidationError if invalid."""
        if value is None:
            return None
        return cls._validate_impl(value, birth_date)
    
    @classmethod
    def _validate_impl(cls, value, birth_date=None):
        if isinstance(value, str):
            try:
                value = datetime.fromisoformat(value).date()
            except (ValueError, AttributeError):
                try:
                    value = datetime.strptime(value, '%Y-%m-%d').date()
                except ValueError:
                    raise ValidationError(
                        f"Date of diagnosis must be in YYYY-MM-DD format, got '{value}'"
                    )
        elif isinstance(value, datetime):
            value = value.date()
        elif not isinstance(value, date):
            raise ValidationError(
                f"Date of diagnosis must be a date, got {type(value).__name__}"
            )
        
        max_date = date.today() 
        if value > max_date:
            raise ValidationError(
                f"Date of diagnosis cannot be in the future"
            )
        
        if birth_date is not None:
            if value < birth_date:
                raise ValidationError(
                    f"Date of diagnosis cannot be before you were born ({birth_date})"
                )
        
        if value < cls.MIN_DATE:
            raise ValidationError(
                f"Date of diagnosis must be after {cls.MIN_DATE}"
            )
        
        return value


class ActivityLevel(BaseAttribute):
    """Validates activity level attribute."""
    
    VALID_CHOICES = [choice[0] for choice in ACTIVITY_LEVEL_CHOICES]
    MAX_LENGTH = 20
    
    @classmethod
    def _validate_impl(cls, value):
        if not isinstance(value, str):
            raise ValidationError(
                f"Activity level must be a string, got {type(value).__name__}"
            )
        
        if len(value) > cls.MAX_LENGTH:
            raise ValidationError(
                f"Activity level must be at most {cls.MAX_LENGTH} characters long"
            )
        
        if value not in cls.VALID_CHOICES:
            raise ValidationError(
                f"Activity level must be one of {cls.VALID_CHOICES}, got '{value}'"
            )
        
        return value


class OtherMedications(BaseAttribute):
    """Validates other medications attribute."""
    
    MAX_LENGTH = 5000  
    
    @classmethod
    def _validate_impl(cls, value):
        if not isinstance(value, str):
            raise ValidationError(
                f"Other medications must be a string, got {type(value).__name__}"
            )
        
        if len(value) > cls.MAX_LENGTH:
            raise ValidationError(
                f"Other medications must be at most {cls.MAX_LENGTH} characters long"
            )
        
        value = value.strip()
        
        if len(value) == 0:
            return None
        
        return value


class OtherHealthConditions(BaseAttribute):
    """Validates other health conditions attribute."""
    
    MAX_LENGTH = 5000  
    
    @classmethod
    def _validate_impl(cls, value):
        if not isinstance(value, str):
            raise ValidationError(
                f"Other health conditions must be a string, got {type(value).__name__}"
            )
        
        if len(value) > cls.MAX_LENGTH:
            raise ValidationError(
                f"Other health conditions must be at most {cls.MAX_LENGTH} characters long"
            )
        
        value = value.strip()
        
        if len(value) == 0:
            return None
        
        return value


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
    birth_date = models.DateField(blank=True, null=True, help_text="Date of birth")
    gender = models.CharField(
        max_length=20,
        choices=GENDER_CHOICES,
        blank=True,
        null=True,
        help_text="Gender"
    )
    weight_kg = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        blank=True,
        null=True,
        help_text="Weight in kilograms"
    )
    height_cm = models.DecimalField(
        max_digits=3,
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
        
        # Validate each attribute using its corresponding class
        if self.diabetes_type is not None:
            self.diabetes_type = DiabetesType.validate(self.diabetes_type)
        
        if self.insulin_routine is not None:
            self.insulin_routine = InsulinRoutine.validate(self.insulin_routine)
        
        if self.health_goals is not None:
            self.health_goals = HealthGoals.validate(self.health_goals)
        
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
        self.full_clean()  # This calls clean() and validates all fields
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"Profile for {self.user.username}"

