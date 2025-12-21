from django.urls import path
from ..view.View import DefinitionView, BookmarkToggleView, UserBookmarksView
from ..service.Service import DefinitionService
from ..repository.Repository import DjangoDefinitionRepository
from ..repository.BookmarkRepository import DjangoBookmarkRepository

# Instantiate repositories and service
def_repo = DjangoDefinitionRepository()
bookmark_repo = DjangoBookmarkRepository()
definition_service = DefinitionService(def_repository=def_repo, bookmark_repository=bookmark_repo)

# Instantiate views with the service
definition_view = DefinitionView.as_view(service=definition_service)
bookmark_toggle_view = BookmarkToggleView.as_view(service=definition_service)
user_bookmarks_view = UserBookmarksView.as_view(service=definition_service)

urlpatterns = [
    path('definitions/', definition_view, name='get_definitions'),
    path('definitions/<int:definition_id>/bookmark/', bookmark_toggle_view, name='toggle_bookmark'),
    path('bookmarks/', user_bookmarks_view, name='get_user_bookmarks'),
]
