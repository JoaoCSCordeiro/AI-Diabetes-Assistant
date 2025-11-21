from django.urls import path
from ..view.View import RecordEventView, ListTrophiesView, MyTrophiesView, ProgressView


urlpatterns = [
    path("gamification/event", RecordEventView.as_view(), name="gami-record-event"),
    path(
        "gamification/trophies", ListTrophiesView.as_view(), name="gami-list-trophies"
    ),
    path("gamification/my-trophies", MyTrophiesView.as_view(), name="gami-my-trophies"),
    path("gamification/progress", ProgressView.as_view(), name="gami-progress"),
    # notifications path removed
]
