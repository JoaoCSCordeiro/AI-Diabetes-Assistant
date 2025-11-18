# python
from typing import Optional
from django.contrib.auth import get_user_model
from django.contrib.auth.models import AbstractBaseUser

User = get_user_model()

class UserRepository:
    """
    Simple repository for user persistence operations.
    """

    def create_user(self, username: str, password: str, email: str = "") -> AbstractBaseUser:
        return User.objects.create_user(username=username, password=password, email=email)

    def get_by_username(self, username: str) -> Optional[AbstractBaseUser]:
        return User.objects.filter(username=username).first()

    def get_by_email(self, email: str) -> Optional[AbstractBaseUser]:
        if not email:
            return None
        return User.objects.filter(email__iexact=email).first()

    def get_by_id(self, user_id: int) -> Optional[AbstractBaseUser]:
        return User.objects.filter(id=user_id).first()
