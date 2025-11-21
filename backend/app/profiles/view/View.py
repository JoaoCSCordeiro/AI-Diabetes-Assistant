import json
from typing import Optional, List, Dict
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.http import JsonResponse, HttpResponseBadRequest, HttpResponseServerError
from pydantic import BaseModel, ValidationError

from ..repository.Repository import DjangoProfileRepository
from ..service.Service import ProfileService
from ..mapper.Mapper import ProfileMapper


class HealthGoalRequest(BaseModel):
    category: str
    other_text: Optional[str] = None


class UpdateProfileRequest(BaseModel):
    diabetes_type: Optional[str] = None
    insulin_routine: Optional[str] = None
    health_goals: Optional[List[HealthGoalRequest]] = None
    birth_date: Optional[str] = None  # YYYY-MM-DD format date string
    gender: Optional[str] = None
    weight_kg: Optional[float] = None
    height_cm: Optional[float] = None
    date_of_diagnosis: Optional[str] = None  # ISO format date string
    activity_level: Optional[str] = None
    other_medications: Optional[str] = None
    other_health_conditions: Optional[str] = None


class GetProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        """Get the current user's profile."""
        repo = DjangoProfileRepository()
        service = ProfileService(repo)
        profile = service.get_profile(request.user.id)

        profile_dict = ProfileMapper.profile_to_dict(profile)
        return Response(profile_dict, status=status.HTTP_200_OK)


class UpdateProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        """Update the current user's profile."""
        try:
            # request.data in DRF handles JSON parsing
            req = UpdateProfileRequest(**request.data)
        except ValidationError as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)

        repo = DjangoProfileRepository()
        service = ProfileService(repo)

        try:
            # Map request to update data using mapper
            update_data = ProfileMapper.request_to_update_data(req)

            profile, tip = service.update_profile(request.user.id, **update_data)

            # Map profile to response dictionary using mapper
            profile_dict = ProfileMapper.profile_to_dict(
                profile, include_tip=True, tip=tip
            )
            return Response(profile_dict, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(str(e), status=status.HTTP_500_INTERNAL_SERVER_ERROR)
