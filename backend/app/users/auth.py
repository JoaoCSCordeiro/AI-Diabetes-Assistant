from __future__ import annotations

import jwt
from datetime import datetime
from typing import Optional, Dict, Any
from django.conf import settings
from django.http import HttpRequest

JWT_ALGO = "HS256"
JWT_EXP_SECONDS = 60 * 60  # 1 hour

# In-memory token blacklist: token -> exp (unix ts)
_TOKEN_BLACKLIST: Dict[str, int] = {}


def _purge_blacklist() -> None:
    if not _TOKEN_BLACKLIST:
        return
    now_ts = int(datetime.utcnow().timestamp())
    expired = [tok for tok, exp in _TOKEN_BLACKLIST.items() if exp <= now_ts]
    for tok in expired:
        _TOKEN_BLACKLIST.pop(tok, None)


def blacklist_contains(token: str) -> bool:
    _purge_blacklist()
    return token in _TOKEN_BLACKLIST


def blacklist_add(token: str, exp_ts: int) -> None:
    now_ts = int(datetime.utcnow().timestamp())
    _TOKEN_BLACKLIST[token] = max(exp_ts, now_ts)


def extract_token(request: HttpRequest) -> Optional[str]:
    auth = request.META.get("HTTP_AUTHORIZATION", "")
    if auth.startswith("Bearer "):
        return auth.split(" ", 1)[1].strip()
    return None


def decode_token(token: str, verify_exp: bool = True) -> Optional[Dict[str, Any]]:
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[JWT_ALGO],
            options={"verify_exp": verify_exp},
        )
        return payload  # type: ignore[return-value]
    except Exception:
        return None
