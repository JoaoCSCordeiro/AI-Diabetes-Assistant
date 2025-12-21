from abc import ABC, abstractmethod
from typing import Optional
from ..model.Model import Report
from datetime import date
from ..model.ReportSummary import ReportSummary


class IDataAggregationService(ABC):
    @abstractmethod
    def aggregate_data(
        self, user_id: int, start_date: date, end_date: date
    ) -> ReportSummary:
        pass
