from typing import Optional
from ..service.RepositoryInterface import ProfileRepository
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

    def create(self, user_id: int, **kwargs) -> Profile:
        user = User.objects.get(id=user_id)
        profile = Profile.objects.create(user=user, **kwargs)
        return profile

    def update(self, user_id: int, **kwargs) -> Optional[Profile]:
        try:
            profile = Profile.objects.get(user_id=user_id)
            # Only update fields that are provided (not None)
            update_fields = []
            for key, value in kwargs.items():
                if value is not None:
                    setattr(profile, key, value)
                    update_fields.append(key)
            if update_fields:
                profile.save(update_fields=update_fields)
            return profile
        except Profile.DoesNotExist:
            return None

    def get_or_create(self, user_id: int, **kwargs) -> Profile:
        profile = self.get_by_user_id(user_id)
        if profile is None:
            return self.create(user_id, **kwargs)
        else:
            # Check if any fields need updating
            has_updates = any(value is not None for value in kwargs.values())
            if has_updates:
                return self.update(user_id, **kwargs)
            return profile

