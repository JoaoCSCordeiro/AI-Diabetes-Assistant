from abc import ABC, abstractmethod
from typing import List
from django.conf import settings
from ..model.Model import Definition
from ..model.Bookmark import Bookmark
from ..repository.BookmarkRepository import BookmarkRepository

User = settings.AUTH_USER_MODEL


class DefinitionRepository(ABC):
    @abstractmethod
    def get_all(self) -> List[Definition]:
        pass

    @abstractmethod
    def get_by_id(self, definition_id: int) -> Definition | None:
        pass


class DefinitionService:
    def __init__(self, def_repository: DefinitionRepository, bookmark_repository: BookmarkRepository):
        self.def_repository = def_repository
        self.bookmark_repository = bookmark_repository

    def get_all_definitions(self) -> List[Definition]:
        return self.def_repository.get_all()

    def get_user_bookmarks(self, user: User) -> List[Bookmark]:
        return self.bookmark_repository.get_user_bookmarks(user)

    def get_definitions_with_user_status(self, user: User):
        definitions = self.def_repository.get_all()
        bookmarked_definitions = self.bookmark_repository.get_user_bookmarks(user)
        bookmarked_ids = {b.definition.id for b in bookmarked_definitions}

        return [
            {
                "id": d.id,
                "term": d.term,
                "explanation": d.explanation,
                "bookmarked": d.id in bookmarked_ids,
            }
            for d in definitions
        ]

    def toggle_bookmark(self, user: User, definition_id: int) -> bool:
        definition = self.def_repository.get_by_id(definition_id)
        if not definition:
            raise ValueError("Definition not found")

        bookmark = self.bookmark_repository.get_bookmark(user, definition)
        if bookmark:
            self.bookmark_repository.remove_bookmark(user, definition)
            return False  # Bookmark was removed
        else:
            self.bookmark_repository.add_bookmark(user, definition)
            return True  # Bookmark was added
