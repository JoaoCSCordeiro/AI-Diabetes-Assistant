from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.core.exceptions import ValidationError
from django.utils import timezone
from decimal import Decimal

from .values import (
    INSULIN_TYPE_CHOICES,
    InsulinType,
    Dosage,
    InsulinTypeOther,
    InsulinLogTimestamp,
)


class InsulinLog(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='insulin_logs'
    )
    insulin_type = models.CharField(
        max_length=30,
        choices=INSULIN_TYPE_CHOICES,
        help_text="Type of insulin administered"
    )
    dosage = models.DecimalField(
        max_digits=6,
        decimal_places=2,
        validators=[
            MinValueValidator(Decimal('0.1')),
            MaxValueValidator(Decimal('200.0'))
        ],
        help_text="Dosage in units"
    )
    insulin_type_other = models.CharField(
        max_length=200,
        blank=True,
        null=True,
        help_text="Custom insulin type description (only used when insulin_type is 'other')"
    )
    timestamp = models.DateTimeField(
        default=timezone.now,
        help_text="Exact time of insulin administration"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-timestamp']
        verbose_name = "Insulin Log"
        verbose_name_plural = "Insulin Logs"

    def clean(self):
        """Validate all insulin log attributes using their respective value objects."""
        super().clean()

        if self.insulin_type is not None:
            self.insulin_type = InsulinType.validate(self.insulin_type)

        if self.dosage is not None:
            self.dosage = Dosage.validate(self.dosage)

        if self.insulin_type_other is not None:
            self.insulin_type_other = InsulinTypeOther.validate(
                self.insulin_type_other,
                insulin_type=self.insulin_type
            )

        if self.timestamp is not None:
            birth_date = None
            try:
                if hasattr(self.user, 'profile') and self.user.profile.birth_date:
                    birth_date = self.user.profile.birth_date
            except AttributeError:
                pass

            self.timestamp = InsulinLogTimestamp.validate(self.timestamp, birth_date=birth_date)

        if self.insulin_type == 'other' and not self.insulin_type_other:
            raise ValidationError("insulin_type_other is required when insulin_type is 'other'")

        if self.insulin_type and self.insulin_type != 'other':
            self.insulin_type_other = None

    def save(self, *args, **kwargs):
        """Override save to call clean() for validation."""
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        if InsulinType.is_other(self.insulin_type) and self.insulin_type_other:
            return f'{self.user.username} - {self.dosage} units ({self.insulin_type_other}) at {self.timestamp}'
        display_name = InsulinType.get_display_name(self.insulin_type)
        return f'{self.user.username} - {self.dosage} units ({display_name}) at {self.timestamp}'

    def to_dict(self):
        if InsulinType.is_other(self.insulin_type) and self.insulin_type_other:
            display = self.insulin_type_other
        else:
            display = InsulinType.get_display_name(self.insulin_type)

        return {
            'id': self.id,
            'user_id': self.user.id,
            'insulin_type': self.insulin_type,
            'insulin_type_display': display,
            'insulin_type_other': self.insulin_type_other,
            'dosage': float(self.dosage),
            'timestamp': self.timestamp.isoformat(),
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
