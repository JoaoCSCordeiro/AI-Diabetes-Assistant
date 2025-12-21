from typing import Optional, List
from django.contrib.auth import get_user_model
from django.db.models import Q
from ..model.Model import Friendship, FriendRequest
from ..service.RepositoryInterface import FriendRepository

User = get_user_model()


class DjangoFriendRepository(FriendRepository):
    def get_friends(self, user: User) -> List[User]:
        """Returns a list of a user's friends."""
        friendships = Friendship.objects.filter(Q(user1=user) | Q(user2=user))
        friends = []
        for friendship in friendships:
            if friendship.user1 == user:
                friends.append(friendship.user2)
            else:
                friends.append(friendship.user1)
        return friends

    def are_friends(self, user1: User, user2: User) -> bool:
        """Checks if two users are friends."""
        if user1.id > user2.id:
            user1, user2 = user2, user1
        return Friendship.objects.filter(user1=user1, user2=user2).exists()

    def create_friend_request(self, from_user: User, to_user: User) -> FriendRequest:
        """Creates a new friend request."""
        return FriendRequest.objects.create(from_user=from_user, to_user=to_user)

    def get_friend_request(self, from_user: User, to_user: User) -> Optional[FriendRequest]:
        """Gets a friend request between two users."""
        try:
            return FriendRequest.objects.get(from_user=from_user, to_user=to_user)
        except FriendRequest.DoesNotExist:
            return None

    def get_received_friend_requests(self, user: User) -> List[FriendRequest]:
        """Gets all friend requests received by a user."""
        return FriendRequest.objects.filter(to_user=user, status='pending')

    def accept_friend_request(self, friend_request: FriendRequest) -> None:
        """Accepts a friend request."""
        user1 = friend_request.from_user
        user2 = friend_request.to_user
        if user1.id > user2.id:
            user1, user2 = user2, user1

        Friendship.objects.create(user1=user1, user2=user2)
        friend_request.status = 'accepted'
        friend_request.save()

    def decline_friend_request(self, friend_request: FriendRequest) -> None:
        """Declines a friend request."""
        friend_request.status = 'declined'
        friend_request.save()

    def update_friend_request_status(self, friend_request: FriendRequest, status: str) -> None:
        """Updates the status of a friend request."""
        friend_request.status = status
        friend_request.save()
