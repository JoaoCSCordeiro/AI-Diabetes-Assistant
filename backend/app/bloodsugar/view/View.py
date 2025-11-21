import json
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.http import JsonResponse, HttpResponseBadRequest, HttpResponseNotFound
from django.db.models import Avg, Min, Max
from pydantic import BaseModel, ValidationError, validator
from typing import Literal, Optional

from ..model.Model import BloodSugarLog
from gamification.service.Service import GamificationService
from gamification.repository.Repository import GamificationRepository


class BloodSugarLogRequest(BaseModel):
    value: int
    meal_type: Literal["breakfast", "lunch", "dinner", "snack"]
    meal_time: Literal["before", "after"]

    @validator("value")
    def value_must_be_in_range(cls, v):
        if not 20 <= v <= 600:
            raise ValueError("Blood sugar value must be between 20 and 600")
        return v


class BloodSugarLogUpdateRequest(BaseModel):
    value: Optional[int] = None
    meal_type: Optional[Literal["breakfast", "lunch", "dinner", "snack"]] = None
    meal_time: Optional[Literal["before", "after"]] = None

    @validator("value")
    def value_must_be_in_range(cls, v):
        if v is not None and not 20 <= v <= 600:
            raise ValueError("Blood sugar value must be between 20 and 600")
        return v


class BloodSugarLogListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        logs = BloodSugarLog.objects.filter(user=request.user)
        data = [log.to_dict() for log in logs]
        return Response(data, status=status.HTTP_200_OK)

    def post(self, request):
        try:
            # request.data in DRF handles JSON parsing
            log_data = BloodSugarLogRequest(**request.data)

            log = BloodSugarLog.objects.create(
                user=request.user,
                value=log_data.value,
                meal_type=log_data.meal_type,
                meal_time=log_data.meal_time,
            )

            awarded = []
            service = GamificationService(GamificationRepository())
            service.ensure_bootstrap()
            result = service.record_event(request.user, "blood_sugar_logged")
            awarded = result.get("awarded", [])

            return Response(
                {"log": log.to_dict(), "awarded": awarded},
                status=status.HTTP_201_CREATED,
            )
        except ValidationError as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)


class BloodSugarLogDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self, log_id, user):
        try:
            return BloodSugarLog.objects.get(pk=log_id, user=user)
        except BloodSugarLog.DoesNotExist:
            return None

    def put(self, request, log_id):
        log = self.get_object(log_id, request.user)
        if not log:
            return Response("Log not found", status=status.HTTP_404_NOT_FOUND)

        try:
            update_data = BloodSugarLogUpdateRequest(**request.data)

            if update_data.value is not None:
                log.value = update_data.value
            if update_data.meal_type is not None:
                log.meal_type = update_data.meal_type
            if update_data.meal_time is not None:
                log.meal_time = update_data.meal_time

            log.save()
            return Response(log.to_dict(), status=status.HTTP_200_OK)
        except ValidationError as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, log_id):
        log = self.get_object(log_id, request.user)
        if not log:
            return Response("Log not found", status=status.HTTP_404_NOT_FOUND)

        log.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class BloodSugarPatternView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        patterns = (
            BloodSugarLog.objects.filter(user=request.user)
            .values("meal_type", "meal_time")
            .annotate(
                avg_value=Avg("value"),
                min_value=Min("value"),
                max_value=Max("value"),
            )
            .order_by("meal_type", "meal_time")
        )

        return Response(list(patterns), status=status.HTTP_200_OK)
