from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.contrib.auth import get_user_model
from ..service.Service import FriendService
from ..repository.Repository import DjangoFriendRepository
from ..mapper.Mapper import FriendMapper

User = get_user_model()


class FriendListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        repo = DjangoFriendRepository()
        service = FriendService(repo)

        users, trophy_counts = service.get_friends_with_trophy_counts(request.user)
        response_data = FriendMapper.to_friend_list_dto(users, trophy_counts)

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
            trophies = service.get_friend_trophies(request.user, username)
            response_data = FriendMapper.to_trophy_list_dto(trophies)
            return Response(response_data, status=status.HTTP_200_OK)
        except Exception as e:
            if "User not found" in str(e):
                return Response({"error": str(e)}, status=status.HTTP_404_NOT_FOUND)
            elif "not friends" in str(e):
                return Response({"error": str(e)}, status=status.HTTP_403_FORBIDDEN)
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
