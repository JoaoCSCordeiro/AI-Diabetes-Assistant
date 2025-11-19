from django.core.exceptions import ValidationError
from decimal import Decimal
from datetime import date, datetime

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

HEALTH_GOAL_CATEGORY_CHOICES = [
    ('blood_sugar_control', 'Blood Sugar Control'),
    ('weight_management', 'Weight Management'),
    ('medication_adherence', 'Medication Adherence'),
    ('lifestyle_improvement', 'Lifestyle Improvement'),
    ('other', 'Other'),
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


class HealthGoalCategory(BaseAttribute):
    """Validates health goal category attribute."""
    
    VALID_CHOICES = [choice[0] for choice in HEALTH_GOAL_CATEGORY_CHOICES]
    MAX_LENGTH = 30
    
    @classmethod
    def _validate_impl(cls, value):
        if not isinstance(value, str):
            raise ValidationError(f"Health goal category must be a string, got {type(value).__name__}")
        
        if len(value) > cls.MAX_LENGTH:
            raise ValidationError(f"Health goal category must be at most {cls.MAX_LENGTH} characters long")
        
        if value not in cls.VALID_CHOICES:
            raise ValidationError(
                f"Health goal category must be one of {cls.VALID_CHOICES}, got '{value}'"
            )
        
        return value


class HealthGoalsOther(BaseAttribute):
    """Validates health goals other (custom text when category is 'other')."""
    
    MAX_LENGTH = 5000  
    
    @classmethod
    def _validate_impl(cls, value):
        if not isinstance(value, str):
            raise ValidationError(f"Health goals other must be a string, got {type(value).__name__}")
        
        if len(value) > cls.MAX_LENGTH:
            raise ValidationError(
                f"Health goals other must be at most {cls.MAX_LENGTH} characters long"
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

