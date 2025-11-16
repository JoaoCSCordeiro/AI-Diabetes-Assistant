import json
from datetime import datetime, timedelta
from django.http import JsonResponse, HttpResponseBadRequest, HttpResponseForbidden, HttpResponseServerError
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings
from pydantic import BaseModel, ValidationError, EmailStr
import jwt

from ..repository.Repository import UserRepository
from ..service.Service import UserService
from ..auth import (
    extract_token,
    blacklist_contains,
    blacklist_add,
    decode_token,
    JWT_ALGO as AUTH_JWT_ALGO,
    JWT_EXP_SECONDS as AUTH_JWT_EXP_SECONDS,
)

JWT_ALGO = AUTH_JWT_ALGO
JWT_EXP_SECONDS = AUTH_JWT_EXP_SECONDS

class RegisterRequest(BaseModel):
    username: str
    password: str
    email: EmailStr

class LoginRequest(BaseModel):
    username: str
    password: str

def _user_to_dict(user):
    return getattr(user, "to_dict", lambda: {"id": user.id, "username": user.username, "email": user.email or ""})()

# Simple in-memory rate limiter for demo purposes (per IP)
_REGISTER_ATTEMPTS = {}
_WINDOW_SECONDS = 60
_MAX_ATTEMPTS = 20

def _purge_blacklist():
    # Backward-compat shim: logic moved to users.auth
    pass

@csrf_exempt
def register(request):
    if request.method != "POST":
        return HttpResponseBadRequest("Method not allowed")
    # throttle by IP
    ip = request.META.get("REMOTE_ADDR", "unknown")
    now = int(datetime.utcnow().timestamp())
    bucket = _REGISTER_ATTEMPTS.get(ip, [])
    bucket = [t for t in bucket if now - t < _WINDOW_SECONDS]
    if len(bucket) >= _MAX_ATTEMPTS:
        return HttpResponseForbidden("too many requests, slow down")
    try:
        body = json.loads(request.body.decode("utf-8") or "{}")
        req = RegisterRequest(**body)
    except (json.JSONDecodeError, ValidationError) as e:
        return HttpResponseBadRequest(str(e))

    repo = UserRepository()
    service = UserService(repo)

    if repo.get_by_username(req.username):
        return HttpResponseBadRequest("username already taken")
    if repo.get_by_email(req.email):
        return HttpResponseBadRequest("email already registered")

    try:
        user = service.register(req.username, req.password, req.email)
    except ValueError as e:
        return HttpResponseBadRequest(str(e))
    # record successful attempt time for throttle bookkeeping
    bucket.append(now)
    _REGISTER_ATTEMPTS[ip] = bucket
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
    # Return only the token as requested
    return JsonResponse({"access": token})

def _get_token_from_request(request):
    return extract_token(request)

def getUser(request):
    token = _get_token_from_request(request)
    if not token:
        return HttpResponseForbidden("missing token")
    if blacklist_contains(token):
        return HttpResponseForbidden("token revoked")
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


@csrf_exempt
def logoutUser(request):
   
    if request.method != "POST":
        return HttpResponseBadRequest("Method not allowed")

    token = _get_token_from_request(request)
    # If there's no token, respond with success (idempotent logout)
    if not token:
        return JsonResponse({"detail": "logged out"})

    # Already blacklisted => success
    if blacklist_contains(token):
        return JsonResponse({"detail": "logged out"})

    try:
        # Decode without verifying expiration to read 'exp' even if expired
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[JWT_ALGO], options={"verify_exp": False})
        exp = payload.get("exp")
        # If no exp in token, fallback to now + default window
        exp_ts = int(exp) if isinstance(exp, (int, float)) else int(datetime.utcnow().timestamp()) + JWT_EXP_SECONDS
        blacklist_add(token, exp_ts)
    except Exception:
        # On any decode error, still treat as logged out (idempotent)
        pass

    return JsonResponse({"detail": "logged out"})
