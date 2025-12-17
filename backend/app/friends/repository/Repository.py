from typing import Optional, List
from django.contrib.auth import get_user_model
from ..model.Model import Friendship, FriendRequest

User = get_user_model()


class DjangoFriendRepository:
    def get_friends(self, user: User) -> List[User]:
        """Returns a list of a user's friends."""
        friendships = Friendship.objects.filter(user=user)
        return [friendship.friend for friendship in friendships]

    def are_friends(self, user1: User, user2: User) -> bool:
        """Checks if two users are friends."""
        return Friendship.objects.filter(user=user1, friend=user2).exists()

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

    def accept_friend_request(self, friend_request: FriendRequest):
        """Accepts a friend request."""
        Friendship.objects.create(user=friend_request.from_user, friend=friend_request.to_user)
        Friendship.objects.create(user=friend_request.to_user, friend=friend_request.from_user)
        friend_request.status = 'accepted'
        friend_request.save()

    def decline_friend_request(self, friend_request: FriendRequest):
        """Declines a friend request."""
        friend_request.status = 'declined'
        friend_request.save()
