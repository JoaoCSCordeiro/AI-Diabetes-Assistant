# python
from typing import Optional
from django.contrib.auth import authenticate
from ..repository.Repository import UserRepository
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError as DjangoValidationError
from django.contrib.auth.password_validation import validate_password as django_validate_password
from django.contrib.auth.models import AbstractBaseUser

User = get_user_model()

class UserService:
    """
    Business logic layer for users. Uses repository for DB operations.
    """

    def __init__(self, repo: UserRepository):
        self.repo = repo

    def register(self, username: str, password: str, email: str = "") -> AbstractBaseUser:
        # Enforce Django password validators
        try:
            django_validate_password(password)
        except DjangoValidationError as e:
            # Bubble up a readable error for the view to format
            raise ValueError("; ".join(e.messages))
        username = (username or "").strip()
        if len(username) < 3:
            raise ValueError("username must be at least 3 characters")
        # Normalize email
        email = (email or "").strip().lower()

        return self.repo.create_user(username=username, password=password, email=email)

    def authenticate(self, username: str, password: str) -> Optional[AbstractBaseUser]:
        # Leverage Django's authenticate (returns User or None)
        return authenticate(username=username, password=password)

    def get_user(self, user_id: int) -> Optional[AbstractBaseUser]:
        return self.repo.get_by_id(user_id)
