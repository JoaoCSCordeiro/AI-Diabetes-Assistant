from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from decimal import Decimal


class InsulinLog(models.Model):
    class Meta:
        app_label = 'app.insulin'
    
    INSULIN_TYPE_CHOICES = [
        ('rapid_acting', 'Rapid Acting (e.g., Humalog, Novolog)'),
        ('short_acting', 'Short Acting (e.g., Regular)'),
        ('intermediate_acting', 'Intermediate Acting (e.g., NPH)'),
        ('long_acting', 'Long Acting (e.g., Lantus, Levemir)'),
        ('ultra_long_acting', 'Ultra Long Acting (e.g., Tresiba)'),
        ('premixed', 'Premixed'),
        ('other', 'Other'),
    ]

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

    def __str__(self):
        if self.insulin_type == 'other' and self.insulin_type_other:
            return f'{self.user.username} - {self.dosage} units ({self.insulin_type_other}) at {self.timestamp}'
        return f'{self.user.username} - {self.dosage} units ({self.get_insulin_type_display()}) at {self.timestamp}'

    def to_dict(self):
        display = self.get_insulin_type_display()
        if self.insulin_type == 'other' and self.insulin_type_other:
            display = self.insulin_type_other
        
        return {
            'id': self.id,
            'user_id': self.user.id,
            'insulin_type': self.insulin_type,
            'insulin_type_display': display,
            'insulin_type_other': self.insulin_type_other,
            'dosage': float(self.dosage),
            'timestamp': self.timestamp.isoformat(),
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
        }

