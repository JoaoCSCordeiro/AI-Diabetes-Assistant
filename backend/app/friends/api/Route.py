from django.urls import path
from ..view.View import (
    FriendListView,
    FriendRequestView,
    FriendRequestResponseView,
    ReceivedFriendRequestsView,
    FriendTrophyView,
)

urlpatterns = [
    path('', FriendListView.as_view(), name='friend-list'),
    path('requests', ReceivedFriendRequestsView.as_view(), name='received-friend-requests'),
    path('request/<str:username>', FriendRequestView.as_view(), name='friend-request'),
    path('request/respond/<str:username>', FriendRequestResponseView.as_view(), name='friend-request-response'),
    path('<str:username>/trophies', FriendTrophyView.as_view(), name='friend-trophies'),
]
