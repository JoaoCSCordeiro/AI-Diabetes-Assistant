# python
from typing import Optional
from django.contrib.auth import authenticate
from ..repository.Repository import UserRepository
from django.contrib.auth import get_user_model

User = get_user_model()

class UserService:
    """
    Business logic layer for users. Uses repository for DB operations.
    """

    def __init__(self, repo: UserRepository):
        self.repo = repo

    def register(self, username: str, password: str, email: str = "") -> User:
        return self.repo.create_user(username=username, password=password, email=email)

    def authenticate(self, username: str, password: str) -> Optional[User]:
        # Leverage Django's authenticate (returns User or None)
        return authenticate(username=username, password=password)

    def get_user(self, user_id: int) -> Optional[User]:
        return self.repo.get_by_id(user_id)
