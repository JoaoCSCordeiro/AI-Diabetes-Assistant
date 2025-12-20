import pytest
from datetime import date, timedelta
from unittest.mock import Mock

from app.reports.service.GenerateReportService import GenerateReportService
from app.reports.service.DataAggregationService import DataAggregationService
from app.reports.service.repository_interface import ReportRepositoryInterface
from app.reports.model.Model import Report, ReportPeriodType
from app.reports.model.value_objects import ReportSummary

# External Services
from app.bloodsugar.service.Service import BloodSugarService
from app.insulin.service.Service import InsulinService
from app.gamification.service.Service import GamificationService

from django.contrib.auth import get_user_model


@pytest.fixture
def mock_repo():
    return Mock(spec=ReportRepositoryInterface)


@pytest.fixture
def mock_bs_service():
    return Mock(spec=BloodSugarService)


@pytest.fixture
def mock_ins_service():
    return Mock(spec=InsulinService)


@pytest.fixture
def mock_gam_service():
    return Mock(spec=GamificationService)


@pytest.fixture
def aggregation_service(mock_bs_service, mock_ins_service, mock_gam_service):
    return DataAggregationService(mock_bs_service, mock_ins_service, mock_gam_service)


@pytest.fixture
def generate_service(mock_repo, aggregation_service):
    return GenerateReportService(mock_repo, aggregation_service)


def test_data_aggregation(
    aggregation_service, mock_bs_service, mock_ins_service, mock_gam_service
):
    # Setup
    mock_bs_service.get_avg_glucose.return_value = 120.5
    mock_bs_service.get_glucose_history.return_value = []
    mock_ins_service.get_total_injections.return_value = 5
    mock_gam_service.get_learned_definitions_count.return_value = 2

    user_id = 1
    start = date(2023, 1, 1)
    end = date(2023, 1, 7)

    # Execute
    summary = aggregation_service.aggregate_data(user_id, start, end)

    # Verify
    assert summary.total_injections == 5
    assert summary.avg_glucose == 120.5
    assert summary.definitions_learned == 2
    mock_bs_service.get_avg_glucose.assert_called_with(user_id, start, end)


@pytest.mark.django_db
def test_generate_report_weekly(
    generate_service, mock_repo, mock_bs_service, mock_ins_service, mock_gam_service
):
    # Setup Data
    mock_bs_service.get_avg_glucose.return_value = 100
    mock_bs_service.get_glucose_history.return_value = []
    mock_ins_service.get_total_injections.return_value = 10
    mock_gam_service.get_learned_definitions_count.return_value = 3
    mock_repo.save.side_effect = lambda r: r

    # Create User for validation (clean() checks date_joined)
    User = get_user_model()
    # Create user with date_joined significantly in past
    user = User.objects.create_user(username="testuser", password="password")
    # Use update to force date_joined if needed, but auto_now_add usually sets to now.
    # Start date must be >= date_joined.
    # So start_date = today is fine if user created today? No, == is fine.

    start_date = date.today()
    expected_end = start_date + timedelta(days=7)

    # Execute
    # Method signature: generate_report(user_id, period_type, start_date)
    report = generate_service.generate_report(
        user.id, ReportPeriodType.WEEKLY, start_date=start_date
    )

    # Verify
    assert report.user_id == user.id
    assert report.start_date == start_date
    assert report.end_date == expected_end
    assert report.period_type == ReportPeriodType.WEEKLY
    assert report.summary_data.total_injections == 10
    mock_repo.save.assert_called_once()
