from django.urls import path
from ..view.View import (
    InsulinLogListCreateView,
    InsulinLogDetailView,
)

urlpatterns = [
    path(
        "insulin-logs/",
        InsulinLogListCreateView.as_view(),
        name="insulin-logs",
    ),
    path(
        "insulin-logs/<int:log_id>/",
        InsulinLogDetailView.as_view(),
        name="insulin-log-detail",
    ),
]

