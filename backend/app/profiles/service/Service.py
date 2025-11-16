from abc import ABC, abstractmethod
from typing import Optional
from ..model.Model import Profile


class ProfileRepository(ABC):
    @abstractmethod
    def get_by_user_id(self, user_id: int) -> Optional[Profile]:
        pass

    @abstractmethod
    def create(self, user_id: int, diabetes_type: Optional[str] = None, insulin_routine: Optional[str] = None, health_goals: Optional[str] = None) -> Profile:
        pass

    @abstractmethod
    def update(self, user_id: int, diabetes_type: Optional[str] = None, insulin_routine: Optional[str] = None, health_goals: Optional[str] = None) -> Optional[Profile]:
        pass

    @abstractmethod
    def get_or_create(self, user_id: int, diabetes_type: Optional[str] = None, insulin_routine: Optional[str] = None, health_goals: Optional[str] = None) -> Profile:
        pass


class ProfileService:
    def __init__(self, repository: ProfileRepository):
        self.repository = repository

    def get_profile(self, user_id: int) -> Optional[Profile]:
        return self.repository.get_by_user_id(user_id)

    def update_profile(self, user_id: int, diabetes_type: Optional[str] = None, insulin_routine: Optional[str] = None, health_goals: Optional[str] = None) -> Profile:
        return self.repository.get_or_create(user_id, diabetes_type, insulin_routine, health_goals)

