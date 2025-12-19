from decimal import Decimal
from django.core.exceptions import ValidationError

from .BaseAttribute import BaseAttribute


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