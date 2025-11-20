from abc import ABC, abstractmethod
from typing import Optional

from ..model.Model import Profile


class ProfileRepository(ABC):
    @abstractmethod
    def get_by_user_id(self, user_id: int) -> Optional[Profile]:
        pass

    @abstractmethod
    def create(self, user_id: int, **kwargs) -> Profile:
        pass

    @abstractmethod
    def update(self, user_id: int, **kwargs) -> Optional[Profile]:
        pass

    @abstractmethod
    def get_or_create(self, user_id: int, **kwargs) -> Profile:
        pass

