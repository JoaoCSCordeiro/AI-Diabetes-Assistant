from django.urls import path
from ..view.View import (
    BloodSugarLogListCreateView,
    BloodSugarLogDetailView,
    BloodSugarPatternView,
)

urlpatterns = [
    path(
        "blood-sugar-logs/",
        BloodSugarLogListCreateView.as_view(),
        name="blood-sugar-logs",
    ),
    path(
        "blood-sugar-logs/<int:log_id>/",
        BloodSugarLogDetailView.as_view(),
        name="blood-sugar-log-detail",
    ),
    path(
        "blood-sugar-patterns/",
        BloodSugarPatternView.as_view(),
        name="blood-sugar-patterns",
    ),
]
