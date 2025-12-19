from datetime import datetime, date
from django.core.exceptions import ValidationError
from django.utils import timezone

from .BaseAttribute import BaseAttribute


class InsulinLogTimestamp(BaseAttribute):
    """Validates insulin log timestamp attribute."""

    @classmethod
    def validate(cls, value, birth_date=None):
        """
        Validate and return the cleaned value. Raises ValidationError if invalid.

        Args:
            value: The timestamp to validate (datetime, date, or ISO string)
            birth_date: Optional birth_date to ensure timestamp is not before birth

        Returns:
            datetime: Validated datetime object
        """
        if value is None:
            return None
        return cls._validate_impl(value, birth_date)

    @classmethod
    def _validate_impl(cls, value, birth_date=None):
        # Convert string to datetime if needed
        if isinstance(value, str):
            try:
                # Try parsing ISO format
                value = datetime.fromisoformat(value.replace('Z', '+00:00'))
            except (ValueError, AttributeError):
                try:
                    # Try parsing other common formats
                    value = datetime.strptime(value, '%Y-%m-%d %H:%M:%S')
                except ValueError:
                    raise ValidationError(
                        f"Invalid timestamp format. Use ISO format (YYYY-MM-DDTHH:MM:SS) or 'YYYY-MM-DD HH:MM:SS', got '{value}'"
                    )
        elif isinstance(value, date) and not isinstance(value, datetime):
            # Convert date to datetime at start of day
            value = datetime.combine(value, datetime.min.time())
        elif not isinstance(value, datetime):
            raise ValidationError(
                f"Timestamp must be a datetime, got {type(value)._name_}"
            )

        # Make timezone-aware if it's naive
        if timezone.is_naive(value):
            value = timezone.make_aware(value)

        # Get current time for comparison
        now = timezone.now()

        # Validate that timestamp is not in the future
        if value > now:
            raise ValidationError(
                f"Insulin log timestamp cannot be in the future"
            )

        # Validate that timestamp is not before birth_date (if provided)
        if birth_date is not None:
            # Convert birth_date to date for comparison
            if isinstance(birth_date, datetime):
                birth_date_only = birth_date.date()
            elif isinstance(birth_date, date):
                birth_date_only = birth_date
            else:
                # birth_date should always be a date or datetime from Profile model
                # But if it's not, skip this validation to avoid errors
                return value

            # Compare only the date part (ignoring time)
            value_date = value.date()
            if value_date < birth_date_only:
                raise ValidationError(
                    f"Insulin log timestamp cannot be before your birthdate ({birth_date_only})"
                )

        return value