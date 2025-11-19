from typing import Optional, List, Dict
from ..service.RepositoryInterface import ProfileRepository
from ..model.Model import Profile, HealthGoal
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
        # Extract health_goals from kwargs if present
        health_goals_data = kwargs.pop('health_goals', None)
        
        profile = self.get_by_user_id(user_id)
        if profile is None:
            profile = self.create(user_id, **kwargs)
        else:
            # Check if any fields need updating (excluding health_goals)
            has_updates = any(value is not None for value in kwargs.values())
            if has_updates:
                profile = self.update(user_id, **kwargs)
        
        # Handle health goals separately
        if health_goals_data is not None:
            # Delete existing health goals
            profile.health_goals.all().delete()
            
            # Create new health goals (if any)
            for goal_data in health_goals_data:
                if goal_data.get('category'):  # Only create if category is provided
                    HealthGoal.objects.create(
                        profile=profile,
                        category=goal_data['category'],
                        other_text=goal_data.get('other_text') if goal_data['category'] == 'other' else None
                    )
        
        return profile

