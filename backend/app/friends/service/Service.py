from typing import List, Dict, Any, Tuple
from django.contrib.auth import get_user_model
from .RepositoryInterface import FriendRepository
from gamification.service.Service import GamificationService
from gamification.repository.Repository import GamificationRepository as DjangoGamificationRepository

User = get_user_model()


class FriendService:
    def __init__(self, repository: FriendRepository):
        self.repository = repository
        # Initialize GamificationService internally or inject it.
        # For simplicity here, we instantiate it with its default repository.
        self.gamification_service = GamificationService(DjangoGamificationRepository())

    def get_friends_with_trophy_counts(self, user: User) -> Tuple[List[User], Dict[int, int]]:
        friends = self.repository.get_friends(user)
        all_users = friends + [user]

        trophy_counts = {}
        for u in all_users:
            trophies = self.gamification_service.get_user_trophies(u)
            trophy_counts[u.id] = len(trophies)

        return all_users, trophy_counts

    def get_friends(self, user: User) -> List[User]:
        return self.repository.get_friends(user)

    def are_friends(self, user1: User, user2: User) -> bool:
        return self.repository.are_friends(user1, user2)

    def send_friend_request(self, from_user: User, to_user: User):
        if self.repository.are_friends(from_user, to_user):
            raise Exception("You are already friends with this user.")

        # Check if the other user has already sent a request
        incoming_request = self.repository.get_friend_request(to_user, from_user)
        if incoming_request and incoming_request.status == 'pending':
            raise Exception("This user has already sent you a friend request. Please accept it.")

        existing_request = self.repository.get_friend_request(from_user, to_user)
        if existing_request:
            if existing_request.status == 'pending':
                raise Exception("You have already sent a friend request to this user.")
            elif existing_request.status == 'accepted':
                raise Exception("You are already friends with this user.")
            elif existing_request.status == 'declined':
                # Resend request by updating status to pending
                self.repository.update_friend_request_status(existing_request, 'pending')
                return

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

    def get_friend_trophies(self, user: User, friend_username: str) -> List[Dict[str, Any]]:
        try:
            friend_user = User.objects.get(username=friend_username)
        except User.DoesNotExist:
            raise Exception("User not found.")

        if not self.repository.are_friends(user, friend_user) and user != friend_user:
             raise Exception("You are not friends with this user.")

        return self.gamification_service.get_user_trophies(friend_user)
