from datetime import date, timedelta
from typing import Optional
from django.db import transaction
from ..service.IReportRepository import IReportRepository
from ..model.Model import Report, ReportPeriodType
from .DataAggregationService import DataAggregationService
from ..model.ReportSummary import ReportSummary


class GenerateReportService:
    def __init__(
        self,
        repository: IReportRepository,
        aggregation_service: DataAggregationService,
    ):
        self.repository = repository
        self.aggregation_service = aggregation_service

    @transaction.atomic
    def generate_report(
        self,
        user_id: int,
        period_type: str,
        start_date: date,
    ) -> Report:

        # Calculate end_date based on period
        if period_type == ReportPeriodType.WEEKLY:
            end_date = start_date + timedelta(days=7)
        elif period_type == ReportPeriodType.MONTHLY:
            end_date = start_date + timedelta(days=30)
        else:
            end_date = start_date + timedelta(days=30)

        # Aggregate Data
        summary: ReportSummary = self.aggregation_service.aggregate_data(
            user_id, start_date, end_date
        )

        # Create Report
        report = Report(
            user_id=user_id,
            start_date=start_date,
            end_date=end_date,
            period_type=period_type,
        )
        report.summary_data = summary

        saved_report = self.repository.save(report)
        return saved_report
