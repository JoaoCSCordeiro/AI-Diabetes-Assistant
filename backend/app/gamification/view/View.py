import json
from typing import Any, Dict
from django.http import JsonResponse, HttpResponseBadRequest, HttpResponseForbidden
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import get_user_model

from ..service.Service import GamificationService
from ..repository.Repository import GamificationRepository
from users.auth import extract_token, blacklist_contains, decode_token

User = get_user_model()


def _get_user_from_request(request) -> User | None:
    token = extract_token(request)
    if not token:
        return None
    if blacklist_contains(token):
        return None
    payload = decode_token(token)
    if not payload:
        return None
    user_id = payload.get("user_id")
    try:
        return User.objects.get(id=user_id)
    except User.DoesNotExist:
        return None


@csrf_exempt
def record_event(request):
    if request.method != "POST":
        return HttpResponseBadRequest("Method not allowed")
    user = _get_user_from_request(request)
    if not user:
        return HttpResponseForbidden("unauthorized")
    try:
        body: Dict[str, Any] = json.loads(request.body.decode("utf-8") or "{}")
        event = body.get("event")
        payload = body.get("payload")
        if not event:
            return HttpResponseBadRequest("missing event")
    except json.JSONDecodeError as e:
        return HttpResponseBadRequest(str(e))

    service = GamificationService(GamificationRepository())
    service.ensure_bootstrap()
    result = service.record_event(user, event, payload)
    return JsonResponse(result)


def list_trophies(request):
    user = _get_user_from_request(request)
    if not user:
        return HttpResponseForbidden("unauthorized")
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
    return JsonResponse({"trophies": trophies})


def my_trophies(request):
    user = _get_user_from_request(request)
    if not user:
        return HttpResponseForbidden("unauthorized")
    repo = GamificationRepository()
    items = [
        {
            "code": ut.trophy.code,
            "name": ut.trophy.name,
            "description": ut.trophy.description,
            "awarded_at": ut.awarded_at.isoformat(),
        }
        for ut in repo.get_user_trophies(user)
    ]
    return JsonResponse({"trophies": items})


def progress(request):
    user = _get_user_from_request(request)
    if not user:
        return HttpResponseForbidden("unauthorized")
    service = GamificationService(GamificationRepository())
    service.ensure_bootstrap()
    items = service.get_progress_summary(user)
    return JsonResponse({"progress": items})


