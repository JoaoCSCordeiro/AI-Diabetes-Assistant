from django.core.exceptions import ValidationError

from .BaseAttribute import BaseAttribute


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

        # If insulin_type is provided and is not 'other', this field should be None
        if insulin_type is not None and insulin_type != 'other':
            return None

        return cls._validate_impl(value)