from typing import List
from django.conf import settings
from ..model.Model import Definition
from ..model.Bookmark import Bookmark
from ..service.BookmarkRepository import BookmarkRepository

User = settings.AUTH_USER_MODEL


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
