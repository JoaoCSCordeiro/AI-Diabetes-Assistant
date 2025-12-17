from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.contrib.auth import get_user_model
from django.db.models import Count
from ..service.Service import FriendService
from ..repository.Repository import DjangoFriendRepository
from gamification.model.Model import UserTrophy

User = get_user_model()


class FriendListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        repo = DjangoFriendRepository()
        service = FriendService(repo)

        # Get friends and add the current user to the list
        friends = list(service.get_friends(request.user))
        all_users = friends + [request.user]

        # Get trophy counts for all users in a single query
        user_ids = [user.id for user in all_users]
        trophy_counts = UserTrophy.objects.filter(user_id__in=user_ids).values('user_id').annotate(trophy_count=Count('id'))

        # Create a dictionary for easy lookup
        trophy_map = {item['user_id']: item['trophy_count'] for item in trophy_counts}

        # Prepare the response data
        response_data = [
            {
                "username": user.username,
                "trophy_count": trophy_map.get(user.id, 0),
            }
            for user in all_users
        ]

        return Response(response_data, status=status.HTTP_200_OK)


class FriendRequestView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, username):
        repo = DjangoFriendRepository()
        service = FriendService(repo)
        try:
            to_user = User.objects.get(username=username)
            service.send_friend_request(request.user, to_user)
            return Response(status=status.HTTP_201_CREATED)
        except User.DoesNotExist:
            return Response({"error": "User not found."}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class FriendRequestResponseView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, username):
        repo = DjangoFriendRepository()
        service = FriendService(repo)
        try:
            from_user = User.objects.get(username=username)
            action = request.data.get('action')
            if action == 'accept':
                service.accept_friend_request(from_user, request.user)
                return Response(status=status.HTTP_200_OK)
            elif action == 'decline':
                service.decline_friend_request(from_user, request.user)
                return Response(status=status.HTTP_200_OK)
            else:
                return Response({"error": "Invalid action."}, status=status.HTTP_400_BAD_REQUEST)
        except User.DoesNotExist:
            return Response({"error": "User not found."}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class ReceivedFriendRequestsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        repo = DjangoFriendRepository()
        service = FriendService(repo)
        requests = service.get_received_friend_requests(request.user)
        # We'll need a mapper to serialize the request objects
        return Response([req.from_user.username for req in requests], status=status.HTTP_200_OK)


class FriendTrophyView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, username):
        repo = DjangoFriendRepository()
        service = FriendService(repo)
        try:
            friend_user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response({"error": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        if not service.repository.are_friends(request.user, friend_user) and request.user != friend_user:
            return Response({"error": "You are not friends with this user."}, status=status.HTTP_403_FORBIDDEN)

        user_trophies = UserTrophy.objects.filter(user=friend_user).select_related('trophy')
        trophies_data = [
            {
                "name": ut.trophy.name,
                "description": ut.trophy.description,
                "awarded_at": ut.awarded_at,
            }
            for ut in user_trophies
        ]
        return Response({"trophies": trophies_data}, status=status.HTTP_200_OK)
