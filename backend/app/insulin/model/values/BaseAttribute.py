from django.core.exceptions import ValidationError


class BaseAttribute:
    """Base class for all insulin attribute validators."""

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