from abc import ABC, abstractmethod
from typing import List
from django.conf import settings
from ..model.Model import Definition
from ..model.Bookmark import Bookmark

User = settings.AUTH_USER_MODEL


class DefinitionRepository(ABC):
    @abstractmethod
    def get_all(self) -> List[Definition]:
        pass

    @abstractmethod
    def get_by_id(self, definition_id: int) -> Definition | None:
        pass


class BookmarkRepository(ABC):
    @abstractmethod
    def add_bookmark(self, user: User, definition: Definition) -> Bookmark:
        pass

    @abstractmethod
    def remove_bookmark(self, user: User, definition: Definition) -> None:
        pass

    @abstractmethod
    def get_user_bookmarks(self, user: User) -> List[Bookmark]:
        pass

    @abstractmethod
    def get_bookmark(self, user: User, definition: Definition) -> Bookmark | None:
        pass
