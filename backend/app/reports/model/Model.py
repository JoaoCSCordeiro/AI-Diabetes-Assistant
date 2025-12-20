from django.db import models
from django.conf import settings
from django.core.exceptions import ValidationError
from .ReportSummary import ReportSummary


class ReportPeriodType(models.TextChoices):
    WEEKLY = "WEEKLY", "Weekly"
    MONTHLY = "MONTHLY", "Monthly"


class Report(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reports"
    )
    start_date = models.DateField()
    end_date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)
    period_type = models.CharField(max_length=10, choices=ReportPeriodType.choices)
    _summary_data = models.JSONField(db_column="summary_data")

    class Meta:
        ordering = ["-created_at"]

    @property
    def summary_data(self) -> ReportSummary:
        return ReportSummary.from_dict(self._summary_data)

    @summary_data.setter
    def summary_data(self, value: ReportSummary):
        self._summary_data = value.to_dict()

    def clean(self):
        super().clean()
        if self.start_date and self.end_date:
            if self.start_date >= self.end_date:
                raise ValidationError("Start date must be before end date.")

        if self.start_date and self.user.date_joined:
            registration_date = self.user.date_joined.date()
            if self.start_date < registration_date:
                raise ValidationError(
                    "Start date cannot be before user registration date."
                )

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Report({self.period_type}) for {self.user.username} - {self.start_date} to {self.end_date}"
