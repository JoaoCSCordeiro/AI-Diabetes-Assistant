from typing import Optional, List, Dict, Any
from datetime import datetime, date
from django.contrib.auth import get_user_model
from django.db.models import QuerySet
from django.core.exceptions import ValidationError

from ..repository.Repository import InsulinRepository
from ..model.Model import InsulinLog

User = get_user_model()

try:
    from gamification.service.Service import GamificationService
    from gamification.repository.Repository import GamificationRepository

    GAMIFICATION_AVAILABLE = True
except ImportError:
    GAMIFICATION_AVAILABLE = False


class InsulinService:

    def __init__(self, repository: InsulinRepository):
        self.repository = repository

    @staticmethod
    def _parse_timestamp(timestamp_str: Optional[str]) -> Optional[datetime]:
        """Parse timestamp string to datetime object. Raises ValidationError if invalid."""
        if timestamp_str is None:
            return None

        try:
            # Try parsing ISO format
            return datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
        except (ValueError, AttributeError):
            try:
                # Try parsing other common formats
                return datetime.strptime(timestamp_str, '%Y-%m-%d %H:%M:%S')
            except ValueError:
                raise ValidationError(
                    f"Invalid timestamp format. Use ISO format (YYYY-MM-DDTHH:MM:SS) or 'YYYY-MM-DD HH:MM:SS', got '{timestamp_str}'"
                )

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
        timestamp: Optional[str] = None,
        insulin_type_other: Optional[str] = None,
    ) -> Dict[str, Any]:
        parsed_timestamp = self._parse_timestamp(timestamp)

        create_kwargs = {
            'user': user,
            'insulin_type': insulin_type,
            'dosage': dosage,
        }
        if parsed_timestamp is not None:
            create_kwargs['timestamp'] = parsed_timestamp
        if insulin_type_other is not None:
            create_kwargs['insulin_type_other'] = insulin_type_other

        log = self.repository.create(**create_kwargs)
        log_dict = log.to_dict()

        # Record gamification event if available
        awarded = []
        if GAMIFICATION_AVAILABLE:
            try:
                gamification_service = GamificationService(GamificationRepository())
                result = gamification_service.record_event(user, "insulin_logged")
                awarded = result.get("awarded", [])
            except Exception:
                # Silently fail if gamification fails - don't break the main flow
                pass

        return {"log": log_dict, "awarded": awarded}

    def update_log(
        self,
        log_id: int,
        user: User,
        insulin_type: Optional[str] = None,
        dosage: Optional[float] = None,
        timestamp: Optional[str] = None,
        insulin_type_other: Optional[str] = None,
    ) -> Optional[Dict[str, Any]]:
        parsed_timestamp = self._parse_timestamp(timestamp)

        log = self.repository.update(
            log_id=log_id,
            user=user,
            insulin_type=insulin_type,
            dosage=dosage,
            timestamp=parsed_timestamp,
            insulin_type_other=insulin_type_other,
        )
        if not log:
            return None
        return log.to_dict()

    def delete_log(self, log_id: int, user: User) -> bool:
        return self.repository.delete(log_id, user)

    def get_total_injections(
        self, user_id: int, start_date: date, end_date: date
    ) -> int:
        user = User.objects.get(pk=user_id)
        return self.repository.count_by_user_and_date_range(user, start_date, end_date)
