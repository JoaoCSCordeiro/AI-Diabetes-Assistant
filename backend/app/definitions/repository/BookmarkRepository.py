from abc import ABC, abstractmethod
from typing import List
from django.conf import settings
from ..model.Model import Definition
from ..model.Bookmark import Bookmark

User = settings.AUTH_USER_MODEL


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


class DjangoBookmarkRepository(BookmarkRepository):
    def add_bookmark(self, user: User, definition: Definition) -> Bookmark:
        bookmark, _ = Bookmark.objects.get_or_create(user=user, definition=definition)
        return bookmark

    def remove_bookmark(self, user: User, definition: Definition) -> None:
        Bookmark.objects.filter(user=user, definition=definition).delete()

    def get_user_bookmarks(self, user: User) -> List[Bookmark]:
        return list(Bookmark.objects.filter(user=user).select_related('definition'))

    def get_bookmark(self, user: User, definition: Definition) -> Bookmark | None:
        try:
            return Bookmark.objects.get(user=user, definition=definition)
        except Bookmark.DoesNotExist:
            return None
