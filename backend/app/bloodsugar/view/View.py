import json
import jwt
from django.http import JsonResponse, HttpResponseBadRequest, HttpResponseForbidden, HttpResponseNotFound, HttpResponse, HttpResponseNotAllowed
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Avg, Min, Max
from django.conf import settings
from pydantic import BaseModel, ValidationError, validator
from typing import Literal, Optional

from ..model.Model import BloodSugarLog
from users.repository.Repository import UserRepository
from users.auth import extract_token, blacklist_contains, JWT_ALGO
from gamification.service.Service import GamificationService
from gamification.repository.Repository import GamificationRepository

def _get_authenticated_user(request):
    token = extract_token(request)
    if not token or blacklist_contains(token):
        return None
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[JWT_ALGO])
        user_id = payload.get("user_id")
        repo = UserRepository()
        return repo.get_by_id(user_id)
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError):
        return None

class BloodSugarLogRequest(BaseModel):
    value: int
    meal_type: Literal['breakfast', 'lunch', 'dinner', 'snack']
    meal_time: Literal['before', 'after']

  
    def value_must_be_in_range(cls, v):
        if not 20 <= v <= 600:
            raise ValueError('Blood sugar value must be between 20 and 600')
        return v

class BloodSugarLogUpdateRequest(BaseModel):
    value: Optional[int] = None
    meal_type: Optional[Literal['breakfast', 'lunch', 'dinner', 'snack']] = None
    meal_time: Optional[Literal['before', 'after']] = None

   
    def value_must_be_in_range(cls, v):
        if v is not None and not 20 <= v <= 600:
            raise ValueError('Blood sugar value must be between 20 and 600')
        return v

@csrf_exempt
def blood_sugar_logs(request):
    user = _get_authenticated_user(request)
    if not user:
        return HttpResponse('Authentication required', status=401)

    if request.method == 'POST':
        try:
            body = json.loads(request.body.decode('utf-8'))
            log_data = BloodSugarLogRequest(**body)

            log = BloodSugarLog.objects.create(
                user=user,
                value=log_data.value,
                meal_type=log_data.meal_type,
                meal_time=log_data.meal_time,
            )

           
            awarded = []
            service = GamificationService(GamificationRepository())
            service.ensure_bootstrap()
            result = service.record_event(user, "blood_sugar_logged")
            awarded = result.get("awarded", [])
           

            return JsonResponse({"log": log.to_dict(), "awarded": awarded}, status=201)
        except (json.JSONDecodeError, ValidationError) as e:
            return HttpResponseBadRequest(str(e))

    elif request.method == 'GET':
        logs = BloodSugarLog.objects.filter(user=user)
        data = [log.to_dict() for log in logs]
        return JsonResponse(data, safe=False)

    return HttpResponseNotAllowed(['GET', 'POST'])

@csrf_exempt
def blood_sugar_log_detail(request, log_id):
    user = _get_authenticated_user(request)
    if not user:
        return HttpResponse('Authentication required', status=401)

    try:
        log = BloodSugarLog.objects.get(pk=log_id, user=user)
    except BloodSugarLog.DoesNotExist:
        return HttpResponseNotFound('Log not found')

    if request.method == 'PUT':
        try:
            body = json.loads(request.body.decode('utf-8'))
            update_data = BloodSugarLogUpdateRequest(**body)

            if update_data.value is not None:
                log.value = update_data.value
            if update_data.meal_type is not None:
                log.meal_type = update_data.meal_type
            if update_data.meal_time is not None:
                log.meal_time = update_data.meal_time

            log.save()
            return JsonResponse(log.to_dict())
        except (json.JSONDecodeError, ValidationError) as e:
            return HttpResponseBadRequest(str(e))

    elif request.method == 'DELETE':
        log.delete()
        return HttpResponse(status=204)

    return HttpResponseNotAllowed(['PUT', 'DELETE'])

@csrf_exempt
def blood_sugar_patterns(request):
    user = _get_authenticated_user(request)
    if not user:
        return HttpResponse('Authentication required', status=401)

    if request.method == 'GET':
        patterns = BloodSugarLog.objects.filter(user=user) \
            .values('meal_type', 'meal_time') \
            .annotate(
                avg_value=Avg('value'),
                min_value=Min('value'),
                max_value=Max('value'),
            ).order_by('meal_type', 'meal_time')

        return JsonResponse(list(patterns), safe=False)

    return HttpResponseNotAllowed(['GET'])
