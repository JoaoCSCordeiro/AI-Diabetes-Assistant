from typing import Optional
from ..service.Service import ProfileRepository
from ..model.Model import Profile
from django.contrib.auth import get_user_model

User = get_user_model()


class DjangoProfileRepository(ProfileRepository):
    """Repository implementation backed by Django ORM."""

    def get_by_user_id(self, user_id: int) -> Optional[Profile]:
        try:
            return Profile.objects.get(user_id=user_id)
        except Profile.DoesNotExist:
            return None

    def create(self, user_id: int, diabetes_type: Optional[str] = None, insulin_routine: Optional[str] = None, health_goals: Optional[str] = None) -> Profile:
        user = User.objects.get(id=user_id)
        profile = Profile.objects.create(
            user=user,
            diabetes_type=diabetes_type,
            insulin_routine=insulin_routine,
            health_goals=health_goals
        )
        return profile

    def update(self, user_id: int, diabetes_type: Optional[str] = None, insulin_routine: Optional[str] = None, health_goals: Optional[str] = None) -> Optional[Profile]:
        try:
            profile = Profile.objects.get(user_id=user_id)
            if diabetes_type is not None:
                profile.diabetes_type = diabetes_type
            if insulin_routine is not None:
                profile.insulin_routine = insulin_routine
            if health_goals is not None:
                profile.health_goals = health_goals
            profile.save()
            return profile
        except Profile.DoesNotExist:
            return None

    def get_or_create(self, user_id: int, diabetes_type: Optional[str] = None, insulin_routine: Optional[str] = None, health_goals: Optional[str] = None) -> Profile:
        profile = self.get_by_user_id(user_id)
        if profile is None:
            return self.create(user_id, diabetes_type, insulin_routine, health_goals)
        else:
            if diabetes_type is not None or insulin_routine is not None or health_goals is not None:
                return self.update(user_id, diabetes_type, insulin_routine, health_goals)
            return profile

