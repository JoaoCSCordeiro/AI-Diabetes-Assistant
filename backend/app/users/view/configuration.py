from ..repository.Repository import UserRepository
from ..service.Service import UserService
from .oauth_providers import GoogleOAuthProvider


def get_user_service() -> UserService:
    """
    Factory for UserService with its concrete repository.
    Central place to wire user-related dependencies.
    """
    return UserService(UserRepository())


def get_oauth_provider() -> GoogleOAuthProvider:
    """
    Factory for the concrete OAuth provider adapter.
    Keeping this here allows swapping providers via configuration.
    """
    return GoogleOAuthProvider()

