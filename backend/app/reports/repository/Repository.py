from abc import ABC, abstractmethod
from typing import List, Optional
from django.db.utils import IntegrityError
from ..model.Model import Report


from ..service.IReportRepository import IReportRepository


class ReportRepository(IReportRepository):
    def save(self, report: Report) -> Report:
        report.full_clean()
        report.save()
        return report

    def get_by_id(self, report_id: int) -> Optional[Report]:
        try:
            return Report.objects.get(id=report_id)
        except Report.DoesNotExist:
            return None

    def get_by_user(self, user_id: int) -> List[Report]:
        return list(Report.objects.filter(user_id=user_id))

    def delete(self, report: Report) -> None:
        report.delete()
