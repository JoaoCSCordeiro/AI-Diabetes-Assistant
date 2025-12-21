from typing import List, Optional
from ..service.IReportRepository import IReportRepository
from ..model.Model import Report
from datetime import date, timedelta
from django.db import transaction
from ..model.Model import ReportPeriodType
from ..model.ReportSummary import ReportSummary
from .IReportService import IReportService
from .IDataAggregationService import IDataAggregationService


class ReportService(IReportService):
    def __init__(
        self,
        repository: IReportRepository,
        aggregation_service: IDataAggregationService,
    ):
        self.repository = repository
        self.aggregation_service = aggregation_service

    def get_user_reports(self, user_id: int) -> List[Report]:
        return self.repository.get_by_user(user_id)

    def get_report_detail(self, report_id: int, user_id: int) -> Optional[Report]:
        report = self.repository.get_by_id(report_id)
        if not report:
            return None

        # Ownership check
        if report.user_id != user_id:
            raise PermissionError("User is not the owner of this report")

        return report

    def delete_report(self, report_id: int, user_id: int) -> None:
        report = self.repository.get_by_id(report_id)
        if not report:
            raise ValueError("Report not found")

        if report.user_id != user_id:
            raise PermissionError("User is not the owner of this report")

        self.repository.delete(report)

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
