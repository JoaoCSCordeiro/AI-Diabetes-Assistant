from typing import Optional, List, Dict, Any
from datetime import datetime
from django.contrib.auth import get_user_model
from django.db.models import QuerySet

from ..repository.Repository import InsulinRepository
from ..model.Model import InsulinLog

User = get_user_model()


class InsulinService:

    def __init__(self, repository: InsulinRepository):
        self.repository = repository

    def get_user_logs(self, user: User) -> List[Dict[str, Any]]:
        logs = self.repository.get_by_user(user)
        return [log.to_dict() for log in logs]

    def get_log_by_id(self, log_id: int, user: User) -> Optional[Dict[str, Any]]:
        log = self.repository.get_by_id(log_id, user)
        if not log:
            return None
        return log.to_dict()

    def create_log(
        self,
        user: User,
        insulin_type: str,
        dosage: float,
        timestamp: Optional[datetime] = None,
        insulin_type_other: Optional[str] = None,
    ) -> Dict[str, Any]:
        create_kwargs = {
            'user': user,
            'insulin_type': insulin_type,
            'dosage': dosage,
        }
        if timestamp is not None:
            create_kwargs['timestamp'] = timestamp
        if insulin_type_other is not None:
            create_kwargs['insulin_type_other'] = insulin_type_other
        
        log = self.repository.create(**create_kwargs)
        return log.to_dict()

    def update_log(
        self,
        log_id: int,
        user: User,
        insulin_type: Optional[str] = None,
        dosage: Optional[float] = None,
        timestamp: Optional[datetime] = None,
        insulin_type_other: Optional[str] = None,
    ) -> Optional[Dict[str, Any]]:
        log = self.repository.update(
            log_id=log_id,
            user=user,
            insulin_type=insulin_type,
            dosage=dosage,
            timestamp=timestamp,
            insulin_type_other=insulin_type_other,
        )
        if not log:
            return None
        return log.to_dict()

    def delete_log(self, log_id: int, user: User) -> bool:
        return self.repository.delete(log_id, user)

