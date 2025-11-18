from __future__ import annotations

from typing import Callable, Optional, Any
import jwt
from django.http import HttpRequest

from .auth import (
    extract_token,
    blacklist_contains,
    decode_token,
)


class JWTAuthenticationMiddleware:
   

    def __init__(self, get_response: Callable[[HttpRequest], Any]):
        self.get_response = get_response

    def __call__(self, request: HttpRequest):
        token = extract_token(request)
        request.jwt_token = token
        request.jwt_valid = False
        request.jwt_error = None
        request.jwt = None

        if token:
            if blacklist_contains(token):
                request.jwt_error = "blacklisted"
            else:
                payload = decode_token(token, verify_exp=True)
                if payload is not None:
                    request.jwt = payload
                    request.jwt_valid = True
                else:
                    # Check if just expired and still readable without exp verification
                    payload2 = decode_token(token, verify_exp=False)
                    request.jwt = payload2
                    request.jwt_error = "expired_or_invalid"

        response = self.get_response(request)
        return response
