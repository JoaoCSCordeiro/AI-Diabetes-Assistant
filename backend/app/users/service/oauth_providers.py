from abc import ABC, abstractmethod
from typing import Optional

from django.conf import settings
from google.oauth2 import id_token as google_id_token
from google.auth.transport import requests as google_requests


class OAuthProvider(ABC):
    @abstractmethod
    def get_email(self, id_token: str) -> str:
        """
        Validates the given id_token and returns the associated email address.
        Should raise ValueError if the token is invalid or the email is missing.
        """


class GoogleOAuthProvider(OAuthProvider):
    def __init__(self, client_id: Optional[str] = None):
        # Allow overriding client_id for testing; fall back to settings.
        self.client_id = client_id or getattr(settings, "GOOGLE_CLIENT_ID", None)

    def get_email(self, id_token: str) -> str:
        try:
            idinfo = google_id_token.verify_oauth2_token(
                id_token,
                google_requests.Request(),
                self.client_id,
            )
        except Exception:
            raise ValueError("Invalid Google token")

        email = idinfo.get("email")
        if not email:
            raise ValueError("Email not provided by Google")

        return email

