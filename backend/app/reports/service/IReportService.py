from abc import ABC, abstractmethod
from typing import List, Optional
from datetime import date
from ..model.Model import Report


class IReportService(ABC):
    @abstractmethod
    def get_user_reports(self, user_id: int) -> List[Report]:
        pass

    @abstractmethod
    def get_report_detail(self, report_id: int, user_id: int) -> Optional[Report]:
        pass

    @abstractmethod
    def delete_report(self, report_id: int, user_id: int) -> None:
        pass

    @abstractmethod
    def generate_report(
        self,
        user_id: int,
        period_type: str,
        start_date: date,
    ) -> Report:
        pass
