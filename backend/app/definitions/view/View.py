from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import status

from ..service.Service import DefinitionService

class DefinitionView(APIView):
    """
    View to list all definitions. Authentication is optional.
    If the user is authenticated, it will also indicate which definitions are bookmarked.
    """
    permission_classes = [AllowAny]
    service: DefinitionService = None

    def get(self, request, *args, **kwargs):
        definitions = self.service.get_all_definitions()

        bookmarked_ids = set()
        if request.user and request.user.is_authenticated:
            bookmarks = self.service.get_user_bookmarks(request.user)
            bookmarked_ids = {b.definition.id for b in bookmarks}

        data = [
            {
                "id": d.id,
                "term": d.term,
                "explanation": d.explanation,
                "is_bookmarked": d.id in bookmarked_ids,
            }
            for d in definitions
        ]
        return Response(data)

class BookmarkToggleView(APIView):
    """
    Toggles a bookmark for a given definition. Requires authentication.
    """
    permission_classes = [IsAuthenticated]
    service: DefinitionService = None

    def post(self, request, definition_id, *args, **kwargs):
        try:
            was_added = self.service.toggle_bookmark(request.user, definition_id)
            return Response({"status": "success", "bookmarked": was_added})
        except ValueError as e:
            return Response({"status": "error", "message": str(e)}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"status": "error", "message": "An unexpected error occurred."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class UserBookmarksView(APIView):
    """
    Lists all bookmarks for the authenticated user.
    """
    permission_classes = [IsAuthenticated]
    service: DefinitionService = None

    def get(self, request, *args, **kwargs):
        bookmarks = self.service.get_user_bookmarks(request.user)
        data = [
            {
                "id": b.definition.id,
                "term": b.definition.term,
                "explanation": b.definition.explanation,
                "is_bookmarked": True,
            }
            for b in bookmarks
        ]
        return Response(data)
