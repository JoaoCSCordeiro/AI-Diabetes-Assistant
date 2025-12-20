from typing import List, Optional
from ..service.IReportRepository import IReportRepository
from ..model.Model import Report


class GetReportsService:
    def __init__(self, repository: IReportRepository):
        self.repository = repository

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
