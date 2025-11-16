import json
from typing import Optional
from django.http import JsonResponse, HttpResponseBadRequest, HttpResponseForbidden, HttpResponseServerError
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings
from pydantic import BaseModel, ValidationError
import jwt

from ..repository.Repository import DjangoProfileRepository
from ..service.Service import ProfileService
from users.auth import (
    extract_token,
    blacklist_contains,
    decode_token,
    JWT_ALGO as AUTH_JWT_ALGO,
)

JWT_ALGO = AUTH_JWT_ALGO


class UpdateProfileRequest(BaseModel):
    diabetes_type: Optional[str] = None
    insulin_routine: Optional[str] = None
    health_goals: Optional[str] = None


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
    
    if profile is None:
        # Return empty profile if not created yet
        return JsonResponse({
            "diabetes_type": None,
            "insulin_routine": None,
            "health_goals": None,
        })
    
    return JsonResponse({
        "diabetes_type": profile.diabetes_type,
        "insulin_routine": profile.insulin_routine,
        "health_goals": profile.health_goals,
    })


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
        profile = service.update_profile(
            user_id,
            diabetes_type=req.diabetes_type,
            insulin_routine=req.insulin_routine,
            health_goals=req.health_goals
        )
        return JsonResponse({
            "diabetes_type": profile.diabetes_type,
            "insulin_routine": profile.insulin_routine,
            "health_goals": profile.health_goals,
        })
    except Exception as e:
        return HttpResponseServerError(str(e))

