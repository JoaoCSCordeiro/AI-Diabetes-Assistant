from datetime import date
from ..repository.Repository import BloodSugarRepository


class BloodSugarService:
    def __init__(self, repo: BloodSugarRepository):
        self.repo = repo

    def get_avg_glucose(self, user_id: int, start_date: date, end_date: date) -> float:
        return self.repo.get_avg_value_in_range(user_id, start_date, end_date)

    def get_glucose_history(
        self, user_id: int, start_date: date, end_date: date
    ) -> list:
        logs = self.repo.get_logs_in_range(user_id, start_date, end_date)
        return [
            {"value": log.value, "timestamp": log.timestamp.isoformat()} for log in logs
        ]
