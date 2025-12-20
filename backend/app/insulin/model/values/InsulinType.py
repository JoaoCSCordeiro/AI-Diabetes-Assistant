from django.core.exceptions import ValidationError

from .BaseAttribute import BaseAttribute


INSULIN_TYPE_CHOICES = [
    ('rapid_acting', 'Ação Rápida (ex.: Humalog, Novolog)'),
    ('short_acting', 'Ação Curta (ex.: Regular)'),
    ('intermediate_acting', 'Ação Intermediária (ex.: NPH)'),
    ('long_acting', 'Ação Longa (ex.: Lantus, Levemir)'),
    ('ultra_long_acting', 'Ação Ultra Longa (ex.: Tresiba)'),
    ('premixed', 'Pré-misturada'),
    ('other', 'Outro'),
]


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