from typing import List
from django.contrib.auth import get_user_model
from ..repository.Repository import DjangoFriendRepository

User = get_user_model()


class FriendService:
    def __init__(self, repository: DjangoFriendRepository):
        self.repository = repository

    def get_friends(self, user: User) -> List[User]:
        return self.repository.get_friends(user)

    def send_friend_request(self, from_user: User, to_user: User):
        if self.repository.are_friends(from_user, to_user):
            raise Exception("You are already friends with this user.")
        if self.repository.get_friend_request(from_user, to_user):
            raise Exception("You have already sent a friend request to this user.")
        if self.repository.get_friend_request(to_user, from_user):
            raise Exception("This user has already sent you a friend request.")
        self.repository.create_friend_request(from_user, to_user)

    def get_received_friend_requests(self, user: User):
        return self.repository.get_received_friend_requests(user)

    def accept_friend_request(self, from_user: User, to_user: User):
        friend_request = self.repository.get_friend_request(from_user, to_user)
        if not friend_request or friend_request.to_user != to_user:
            raise Exception("Friend request not found.")
        self.repository.accept_friend_request(friend_request)

    def decline_friend_request(self, from_user: User, to_user: User):
        friend_request = self.repository.get_friend_request(from_user, to_user)
        if not friend_request or friend_request.to_user != to_user:
            raise Exception("Friend request not found.")
        self.repository.decline_friend_request(friend_request)
