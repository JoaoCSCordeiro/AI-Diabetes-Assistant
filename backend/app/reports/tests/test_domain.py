import pytest
from datetime import date, timedelta, datetime
from datetime import timezone as dt_timezone
from app.reports.model.Model import Report, ReportPeriodType
from app.reports.model.ReportSummary import ReportSummary
from django.utils import timezone
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError


def test_report_summary_creation():
    summary = ReportSummary(
        total_injections=10,
        avg_glucose=120.5,
        definitions_learned=5,
        glucose_history=[{"date": "2023-01-01", "value": 100}],
    )
    assert summary.total_injections == 10
    assert summary.avg_glucose == 120.5
    assert summary.definitions_learned == 5
    assert len(summary.glucose_history) == 1


def test_report_creation():
    start = date(2023, 1, 1)
    end = date(2023, 1, 7)
    summary = ReportSummary(
        total_injections=5, avg_glucose=110.0, definitions_learned=2, glucose_history=[]
    )

    report = Report(
        user_id=1,
        period_type=ReportPeriodType.WEEKLY,
        start_date=start,
        end_date=end,
        summary_data=summary,
    )

    assert report.user_id == 1
    assert report.period_type == ReportPeriodType.WEEKLY
    assert report.start_date == start
    assert report.end_date == end
    assert report.summary_data == summary


def test_report_validation_dates():
    """Test that start_date must be before end_date"""
    summary = ReportSummary(
        total_injections=0, avg_glucose=0, definitions_learned=0, glucose_history=[]
    )

    User = get_user_model()
    # Create unsaved user instance
    user = User(username="testuser", date_joined=timezone.now())

    # Invalid: Start after End
    report = Report(
        period_type=ReportPeriodType.WEEKLY,
        start_date=date(2023, 1, 8),
        end_date=date(2023, 1, 7),
        summary_data=summary,
    )
    report.user = user

    with pytest.raises(ValidationError, match="Start date must be before end date"):
        report.clean()


def test_report_validation_registration_date():
    """Test that start_date cannot be before user registration"""
    summary = ReportSummary(
        total_injections=0, avg_glucose=0, definitions_learned=0, glucose_history=[]
    )

    User = get_user_model()
    # User joined in 2023
    joined_date = datetime(2023, 1, 1, tzinfo=dt_timezone.utc)
    user = User(username="testuser", date_joined=joined_date)

    # Invalid: Start date (2022) before registration (2023)
    report = Report(
        period_type=ReportPeriodType.WEEKLY,
        start_date=date(2022, 12, 31),
        end_date=date(2023, 1, 7),
        summary_data=summary,
    )
    report.user = user

    with pytest.raises(
        ValidationError, match="Start date cannot be before user registration date"
    ):
        report.clean()
