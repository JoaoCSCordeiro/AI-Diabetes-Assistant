from typing import Optional, List
from django.contrib.auth import get_user_model
from django.db.models import QuerySet

from ..model.Model import InsulinLog

User = get_user_model()


class InsulinRepository:

    def get_by_user(self, user: User) -> QuerySet[InsulinLog]:
        return InsulinLog.objects.filter(user=user).order_by('-timestamp')

    def get_by_id(self, log_id: int, user: User) -> Optional[InsulinLog]:
        try:
            return InsulinLog.objects.get(pk=log_id, user=user)
        except InsulinLog.DoesNotExist:
            return None

    def create(
        self,
        user: User,
        insulin_type: str,
        dosage: float,
        timestamp=None,
        insulin_type_other: Optional[str] = None,
    ) -> InsulinLog:

        create_kwargs = {
            'user': user,
            'insulin_type': insulin_type,
            'dosage': dosage,
        }
        if timestamp is not None:
            create_kwargs['timestamp'] = timestamp
        if insulin_type_other is not None:
            create_kwargs['insulin_type_other'] = insulin_type_other

        return InsulinLog.objects.create(**create_kwargs)

    def update(
        self,
        log_id: int,
        user: User,
        insulin_type: Optional[str] = None,
        dosage: Optional[float] = None,
        timestamp=None,
        insulin_type_other: Optional[str] = None,
    ) -> Optional[InsulinLog]:
        log = self.get_by_id(log_id, user)
        if not log:
            return None

        if insulin_type is not None:
            log.insulin_type = insulin_type

            if insulin_type != 'other':
                log.insulin_type_other = None
        if dosage is not None:
            log.dosage = dosage
        if timestamp is not None:
            log.timestamp = timestamp
        if insulin_type_other is not None:
            log.insulin_type_other = insulin_type_other

        log.save()
        return log

    def delete(self, log_id: int, user: User) -> bool:
        log = self.get_by_id(log_id, user)
        if not log:
            return False

        log.delete()
        return True

    def count_by_user_and_date_range(self, user: User, start_date, end_date) -> int:
        return InsulinLog.objects.filter(
            user=user, timestamp__date__range=(start_date, end_date)
        ).count()
