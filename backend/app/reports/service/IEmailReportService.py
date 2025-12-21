from abc import ABC, abstractmethod
from typing import Optional
from ..model.Model import Report


class IEmailReportService(ABC):
    @abstractmethod
    def send_report_email(self, report_id: int, user_email: str) -> bool:
        pass