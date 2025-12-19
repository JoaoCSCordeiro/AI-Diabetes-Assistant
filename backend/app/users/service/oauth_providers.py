from abc import ABC, abstractmethod


class OAuthProvider(ABC):
    @abstractmethod
    def get_email(self, id_token: str) -> str:
        """
        Validates the given id_token and returns the associated email address.
        Should raise ValueError if the token is invalid or the email is missing.
        """

