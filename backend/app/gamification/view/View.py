import json
from typing import Any, Dict
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.http import JsonResponse, HttpResponseBadRequest, HttpResponseForbidden
from django.contrib.auth import get_user_model

from ..service.Service import GamificationService
from ..repository.Repository import GamificationRepository

User = get_user_model()


class RecordEventView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            # request.data in DRF handles JSON parsing
            body: Dict[str, Any] = request.data
            event = body.get("event")
            if not event:
                return Response("missing event", status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)

        service = GamificationService(GamificationRepository())
        service.ensure_bootstrap()
        result = service.record_event(request.user, event)
        return Response(result, status=status.HTTP_200_OK)


class ListTrophiesView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        repo = GamificationRepository()
        repo.ensure_default_trophies()
        trophies = [
            {
                "code": t.code,
                "name": t.name,
                "description": t.description,
                "requirement": t.requirement_type,
                "threshold": t.threshold,
            }
            for t in repo.get_trophies()
        ]
        return Response({"trophies": trophies}, status=status.HTTP_200_OK)


class MyTrophiesView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        repo = GamificationRepository()
        items = [
            {
                "code": ut.trophy.code,
                "name": ut.trophy.name,
                "description": ut.trophy.description,
                "awarded_at": ut.awarded_at.isoformat(),
            }
            for ut in repo.get_user_trophies(request.user)
        ]
        return Response({"trophies": items}, status=status.HTTP_200_OK)


class ProgressView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        service = GamificationService(GamificationRepository())
        service.ensure_bootstrap()
        items = service.get_progress_summary(request.user)
        return Response({"progress": items}, status=status.HTTP_200_OK)
