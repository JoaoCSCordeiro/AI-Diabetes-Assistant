from abc import ABC, abstractmethod
from typing import List, Optional
from django.contrib.auth import get_user_model
from ..model.Model import FriendRequest

User = get_user_model()


class FriendRepository(ABC):
    @abstractmethod
    def get_friends(self, user: User) -> List[User]:
        pass

    @abstractmethod
    def are_friends(self, user1: User, user2: User) -> bool:
        pass

    @abstractmethod
    def create_friend_request(self, from_user: User, to_user: User) -> FriendRequest:
        pass

    @abstractmethod
    def get_friend_request(self, from_user: User, to_user: User) -> Optional[FriendRequest]:
        pass

    @abstractmethod
    def get_received_friend_requests(self, user: User) -> List[FriendRequest]:
        pass

    @abstractmethod
    def accept_friend_request(self, friend_request: FriendRequest) -> None:
        pass

    @abstractmethod
    def decline_friend_request(self, friend_request: FriendRequest) -> None:
        pass

    @abstractmethod
    def update_friend_request_status(self, friend_request: FriendRequest, status: str) -> None:
        pass
