import json
from typing import Optional
from datetime import datetime
from decimal import Decimal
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
    age: Optional[int] = None
    gender: Optional[str] = None
    weight_kg: Optional[float] = None
    height_cm: Optional[float] = None
    date_of_diagnosis: Optional[str] = None  # ISO format date string
    activity_level: Optional[str] = None
    other_medications: Optional[str] = None
    other_health_conditions: Optional[str] = None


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
            "age": None,
            "gender": None,
            "weight_kg": None,
            "height_cm": None,
            "date_of_diagnosis": None,
            "activity_level": None,
            "other_medications": None,
            "other_health_conditions": None,
        })
    
    return JsonResponse({
        "diabetes_type": profile.diabetes_type,
        "insulin_routine": profile.insulin_routine,
        "health_goals": profile.health_goals,
        "age": profile.age,
        "gender": profile.gender,
        "weight_kg": float(profile.weight_kg) if profile.weight_kg else None,
        "height_cm": float(profile.height_cm) if profile.height_cm else None,
        "date_of_diagnosis": profile.date_of_diagnosis.isoformat() if profile.date_of_diagnosis else None,
        "activity_level": profile.activity_level,
        "other_medications": profile.other_medications,
        "other_health_conditions": profile.other_health_conditions,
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
        # Prepare update data
        update_data = {
            "diabetes_type": req.diabetes_type,
            "insulin_routine": req.insulin_routine,
            "health_goals": req.health_goals,
            "age": req.age,
            "gender": req.gender,
            "weight_kg": Decimal(str(req.weight_kg)) if req.weight_kg is not None else None,
            "height_cm": Decimal(str(req.height_cm)) if req.height_cm is not None else None,
            "date_of_diagnosis": datetime.fromisoformat(req.date_of_diagnosis).date() if req.date_of_diagnosis else None,
            "activity_level": req.activity_level,
            "other_medications": req.other_medications,
            "other_health_conditions": req.other_health_conditions,
        }
        
        profile, tip = service.update_profile(user_id, **update_data) # Unpack profile and tip
        
        return JsonResponse({
            "diabetes_type": profile.diabetes_type,
            "insulin_routine": profile.insulin_routine,
            "health_goals": profile.health_goals,
            "age": profile.age,
            "gender": profile.gender,
            "weight_kg": float(profile.weight_kg) if profile.weight_kg else None,
            "height_cm": float(profile.height_cm) if profile.height_cm else None,
            "date_of_diagnosis": profile.date_of_diagnosis.isoformat() if profile.date_of_diagnosis else None,
            "activity_level": profile.activity_level,
            "other_medications": profile.other_medications,
            "other_health_conditions": profile.other_health_conditions,
            "diabetes_tip": tip, # Include the tip in the response
        })
    except Exception as e:
        return HttpResponseServerError(str(e))
