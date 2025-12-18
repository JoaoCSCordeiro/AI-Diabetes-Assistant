from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from pydantic import ValidationError

from ..service.Service import ReminderService
from ..service.IService import IReminderService
from ..repository.Repository import ReminderRepository
from ..serializer.ReminderRequest import ReminderRequest


def get_service() -> IReminderService:
    return ReminderService(ReminderRepository())


class ReminderListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        service = get_service()
        reminders = service.list_reminders(request.user)
        data = [r.dict() for r in reminders]
        return Response(data, status=status.HTTP_200_OK)

    def post(self, request):
        try:
            req = ReminderRequest(**request.data)
            service = get_service()
            reminder = service.create_reminder(
                user=request.user,
                title=req.title,
                notification_time=req.notification_time,
            )

            return Response(reminder.dict(), status=status.HTTP_201_CREATED)
        except ValidationError as e:
            return Response(e.errors(), status=status.HTTP_400_BAD_REQUEST)
        except ValueError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class ReminderDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        service = get_service()
        reminder = service.get_reminder(request.user, pk)
        if not reminder:
            return Response(
                {"error": "Reminder not found"}, status=status.HTTP_404_NOT_FOUND
            )
        return Response(reminder.dict(), status=status.HTTP_200_OK)

    def put(self, request, pk):
        return self._update(request, pk)

    def patch(self, request, pk):
        return self._update(request, pk)

    def _update(self, request, pk):
        service = get_service()
        try:
            updated = service.update_reminder(request.user, pk, request.data)
            if updated is None:
                return Response(
                    {"error": "Reminder not found"}, status=status.HTTP_404_NOT_FOUND
                )
            return Response(updated.dict(), status=status.HTTP_200_OK)
        except ValidationError as e:
            return Response(e.errors(), status=status.HTTP_400_BAD_REQUEST)
        except ValueError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def delete(self, request, pk):
        service = get_service()
        success = service.delete_reminder(request.user, pk)
        if not success:
            return Response(
                {"error": "Reminder not found"}, status=status.HTTP_404_NOT_FOUND
            )
        return Response(status=status.HTTP_204_NO_CONTENT)
