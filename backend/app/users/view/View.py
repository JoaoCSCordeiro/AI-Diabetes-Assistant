import json
from datetime import datetime, timedelta
from django.http import JsonResponse, HttpResponseBadRequest, HttpResponseForbidden, HttpResponseServerError
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings
from pydantic import BaseModel, ValidationError
import jwt

from ..repository.Repository import UserRepository
from ..service.Service import UserService

JWT_ALGO = "HS256"
JWT_EXP_SECONDS = 60 * 60  # 1 hour

class RegisterRequest(BaseModel):
    username: str
    password: str
    email: str = ""

class LoginRequest(BaseModel):
    username: str
    password: str

def _user_to_dict(user):
    return getattr(user, "to_dict", lambda: {"id": user.id, "username": user.username, "email": user.email or ""})()

@csrf_exempt
def register(request):
    if request.method != "POST":
        return HttpResponseBadRequest("Method not allowed")
    try:
        body = json.loads(request.body.decode("utf-8") or "{}")
        req = RegisterRequest(**body)
    except (json.JSONDecodeError, ValidationError) as e:
        return HttpResponseBadRequest(str(e))

    repo = UserRepository()
    service = UserService(repo)

    if repo.get_by_username(req.username):
        return HttpResponseBadRequest("username already taken")

    user = service.register(req.username, req.password, req.email)
    return JsonResponse(_user_to_dict(user), status=201)

@csrf_exempt
def token(request):
    if request.method != "POST":
        return HttpResponseBadRequest("Method not allowed")
    try:
        body = json.loads(request.body.decode("utf-8") or "{}")
        req = LoginRequest(**body)
    except (json.JSONDecodeError, ValidationError) as e:
        return HttpResponseBadRequest(str(e))

    repo = UserRepository()
    service = UserService(repo)
    user = service.authenticate(req.username, req.password)
    if user is None:
        return HttpResponseForbidden("invalid credentials")

    now = datetime.utcnow()
    payload = {
        "user_id": user.id,
        "username": user.username,
        "iat": now,
        "exp": now + timedelta(seconds=JWT_EXP_SECONDS),
    }
    token = jwt.encode(payload, settings.SECRET_KEY, algorithm=JWT_ALGO)
    return JsonResponse({"access": token, "user": _user_to_dict(user)})

def _get_token_from_request(request):
    auth = request.META.get("HTTP_AUTHORIZATION", "")
    if auth.startswith("Bearer "):
        return auth.split(" ", 1)[1].strip()
    return None

def me(request):
    token = _get_token_from_request(request)
    if not token:
        return HttpResponseForbidden("missing token")
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[JWT_ALGO])
        user_id = payload.get("user_id")
        repo = UserRepository()
        service = UserService(repo)
        user = service.get_user(user_id)
        if not user:
            return HttpResponseForbidden("invalid token user")
        return JsonResponse(_user_to_dict(user))
    except jwt.ExpiredSignatureError:
        return HttpResponseForbidden("token expired")
    except jwt.InvalidTokenError:
        return HttpResponseForbidden("invalid token")
    except Exception as e:
        return HttpResponseServerError(str(e))
