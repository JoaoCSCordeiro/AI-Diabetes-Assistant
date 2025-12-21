from abc import ABC, abstractmethod
from typing import List, Optional
from ..model.Model import Report


class IReportRepository(ABC):
    @abstractmethod
    def save(self, report: Report) -> Report:
        pass

    @abstractmethod
    def get_by_user(self, user_id: int) -> List[Report]:
        pass

    @abstractmethod
    def get_by_id(self, report_id: int) -> Optional[Report]:
        pass

    @abstractmethod
    def delete(self, report: Report) -> None:
        pass
