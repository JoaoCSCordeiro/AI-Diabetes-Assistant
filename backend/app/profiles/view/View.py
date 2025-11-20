import json
from typing import Optional, List, Dict
from django.http import JsonResponse, HttpResponseBadRequest, HttpResponseForbidden, HttpResponseServerError
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings
from pydantic import BaseModel, ValidationError
import jwt

from ..repository.Repository import DjangoProfileRepository
from ..service.Service import ProfileService
from ..mapper.Mapper import ProfileMapper
from users.auth import (
    extract_token,
    blacklist_contains,
    decode_token,
    JWT_ALGO as AUTH_JWT_ALGO,
)

JWT_ALGO = AUTH_JWT_ALGO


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
    critical_high_threshold: Optional[int] = None
    critical_low_threshold: Optional[int] = None


def _get_user_id_from_request(request):
    token = extract_token(request)
    if not token:
        return None
    if blacklist_contains(token):
        return None
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[JWT_ALGO])
        return payload.get("user_id")
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError):
        return None


def get_profile(request):
    """Get the current user's profile."""
    if request.method != 'GET':
        return HttpResponseBadRequest('Method not allowed')

    user_id = _get_user_id_from_request(request)
    if not user_id:
        return HttpResponseForbidden('Authentication required')

    repo = DjangoProfileRepository()
    service = ProfileService(repo)
    profile = service.get_profile(user_id)

    profile_dict = ProfileMapper.profile_to_dict(profile)
    return JsonResponse(profile_dict)


@csrf_exempt
def update_profile(request):
    """Update the current user's profile."""
    if request.method != 'POST':
        return HttpResponseBadRequest('Method not allowed')

    user_id = _get_user_id_from_request(request)
    if not user_id:
        return HttpResponseForbidden('Authentication required')

    try:
        body = json.loads(request.body.decode('utf-8') or '{}')
        req = UpdateProfileRequest(**body)
    except (json.JSONDecodeError, ValidationError) as e:
        return HttpResponseBadRequest(str(e))

    repo = DjangoProfileRepository()
    service = ProfileService(repo)

    try:
        # Map request to update data using mapper
        update_data = ProfileMapper.request_to_update_data(req)

        profile, tip = service.update_profile(user_id, **update_data)

        # Map profile to response dictionary using mapper
        profile_dict = ProfileMapper.profile_to_dict(profile, include_tip=True, tip=tip)
        return JsonResponse(profile_dict)
    except Exception as e:
        return HttpResponseServerError(str(e))
