# python
from typing import Optional
from django.contrib.auth import get_user_model

User = get_user_model()

class UserRepository:
    """
    Simple repository for user persistence operations.
    """

    def create_user(self, username: str, password: str, email: str = "") -> User:
        return User.objects.create_user(username=username, password=password, email=email)

    def get_by_username(self, username: str) -> Optional[User]:
        return User.objects.filter(username=username).first()

    def get_by_id(self, user_id: int) -> Optional[User]:
        return User.objects.filter(id=user_id).first()
