from django.core.exceptions import ValidationError
from decimal import Decimal


INSULIN_TYPE_CHOICES = [
    ('rapid_acting', 'Ação Rápida (ex.: Humalog, Novolog)'),
    ('short_acting', 'Ação Curta (ex.: Regular)'),
    ('intermediate_acting', 'Ação Intermediária (ex.: NPH)'),
    ('long_acting', 'Ação Longa (ex.: Lantus, Levemir)'),
    ('ultra_long_acting', 'Ação Ultra Longa (ex.: Tresiba)'),
    ('premixed', 'Pré-misturada'),
    ('other', 'Outro'),
]


class BaseAttribute:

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


class InsulinType(BaseAttribute):
    """Validates insulin type attribute."""

    VALID_CHOICES = [choice[0] for choice in INSULIN_TYPE_CHOICES]
    MAX_LENGTH = 30

    @classmethod
    def _validate_impl(cls, value):
        if not isinstance(value, str):
            raise ValidationError(f"Insulin type must be a string, got {type(value)._name_}")

        if len(value) > cls.MAX_LENGTH:
            raise ValidationError(f"Insulin type must be at most {cls.MAX_LENGTH} characters long")

        if value not in cls.VALID_CHOICES:
            raise ValidationError(
                f"Insulin type must be one of {cls.VALID_CHOICES}, got '{value}'"
            )

        return value

    @classmethod
    def get_display_name(cls, value):
        """Get the display name for a given insulin type value."""
        if value not in cls.VALID_CHOICES:
            return value
        for choice_value, choice_display in INSULIN_TYPE_CHOICES:
            if choice_value == value:
                return choice_display
        return value

    @classmethod
    def is_other(cls, value):
        """Check if the insulin type is 'other'."""
        return value == 'other'


class Dosage(BaseAttribute):
    """Validates insulin dosage in units."""

    MIN_DOSAGE = Decimal('0.1')
    MAX_DOSAGE = Decimal('200.0')

    @classmethod
    def _validate_impl(cls, value):
        if isinstance(value, (int, float)):
            value = Decimal(str(value))
        elif not isinstance(value, Decimal):
            try:
                value = Decimal(str(value))
            except (ValueError, TypeError):
                raise ValidationError(
                    f"Dosage must be a decimal number, got {type(value)._name_}"
                )

        if value < cls.MIN_DOSAGE:
            raise ValidationError(
                f"Dosage must be at least {cls.MIN_DOSAGE} units"
            )

        if value > cls.MAX_DOSAGE:
            raise ValidationError(
                f"Dosage must be at most {cls.MAX_DOSAGE} units"
            )

        return value.quantize(Decimal('0.01'))

    @classmethod
    def is_within_range(cls, value):
        """Check if dosage is within valid range."""
        try:
            if isinstance(value, (int, float)):
                value = Decimal(str(value))
            elif not isinstance(value, Decimal):
                value = Decimal(str(value))
            return cls.MIN_DOSAGE <= value <= cls.MAX_DOSAGE
        except (ValueError, TypeError):
            return False


class InsulinTypeOther(BaseAttribute):
    """Validates custom insulin type description (only used when insulin_type is 'other')."""

    MAX_LENGTH = 200

    @classmethod
    def _validate_impl(cls, value):
        if not isinstance(value, str):
            raise ValidationError(
                f"Insulin type other must be a string, got {type(value)._name_}"
            )

        if len(value) > cls.MAX_LENGTH:
            raise ValidationError(
                f"Insulin type other must be at most {cls.MAX_LENGTH} characters long"
            )

        value = value.strip()

        if len(value) == 0:
            return None

        return value

    @classmethod
    def validate(cls, value, insulin_type=None):
        """Validate and return the cleaned value. Raises ValidationError if invalid."""
        if value is None:
            return None

        if insulin_type is not None and insulin_type != 'other':
            return None

        return cls._validate_impl(value)