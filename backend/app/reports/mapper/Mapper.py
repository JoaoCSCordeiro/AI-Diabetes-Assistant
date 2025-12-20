from ..model.Model import Report
from ..model.ReportSummary import ReportSummary
from ..api.dtos.response import ReportDTO, ReportSummaryDTO


class ReportMapper:
    @staticmethod
    def to_dto(report: Report) -> ReportDTO:
        summary = report.summary_data
        return ReportDTO(
            id=report.id,
            user_id=report.user.id,
            start_date=report.start_date.isoformat(),
            end_date=report.end_date.isoformat(),
            created_at=report.created_at.isoformat(),
            period_type=report.period_type,
            summary_data=ReportSummaryDTO(
                total_injections=summary.total_injections,
                avg_glucose=summary.avg_glucose,
                definitions_learned=summary.definitions_learned,
                glucose_history=summary.glucose_history or [],
            ),
        )
