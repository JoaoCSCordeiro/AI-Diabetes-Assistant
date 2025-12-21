from datetime import date
from ..model.ReportSummary import ReportSummary
from bloodsugar.service.Service import BloodSugarService
from insulin.service.Service import InsulinService
from gamification.service.Service import GamificationService
from .IDataAggregationService import IDataAggregationService


class DataAggregationService(IDataAggregationService):
    def __init__(
        self,
        bloodsugar_service: BloodSugarService,
        insulin_service: InsulinService,
        gamification_service: GamificationService,
    ):
        self.bloodsugar_service = bloodsugar_service
        self.insulin_service = insulin_service
        self.gamification_service = gamification_service

    def aggregate_data(
        self, user_id: int, start_date: date, end_date: date
    ) -> ReportSummary:
        total_injections = self.insulin_service.get_total_injections(
            user_id, start_date, end_date
        )
        avg_glucose = self.bloodsugar_service.get_avg_glucose(
            user_id, start_date, end_date
        )
        definitions_learned = self.gamification_service.get_learned_definitions_count(
            user_id, start_date, end_date
        )

        glucose_history = self.bloodsugar_service.get_glucose_history(
            user_id, start_date, end_date
        )

        return ReportSummary(
            total_injections=total_injections,
            avg_glucose=round(avg_glucose, 2),
            definitions_learned=definitions_learned,
            glucose_history=glucose_history,
        )
