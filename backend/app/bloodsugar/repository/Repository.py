from datetime import date
from django.db.models import Avg, QuerySet
from ..model.Model import BloodSugarLog


class BloodSugarRepository:
    def get_logs_in_range(
        self, user_id: int, start_date: date, end_date: date
    ) -> QuerySet[BloodSugarLog]:
        return BloodSugarLog.objects.filter(
            user_id=user_id, timestamp__date__range=(start_date, end_date)
        ).order_by("timestamp")

    def get_avg_value_in_range(
        self, user_id: int, start_date: date, end_date: date
    ) -> float:
        result = BloodSugarLog.objects.filter(
            user_id=user_id, timestamp__date__range=(start_date, end_date)
        ).aggregate(Avg("value"))
        return result["value__avg"] or 0.0
