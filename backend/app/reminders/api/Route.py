from django.urls import path
from ..view.View import ReminderListCreateView, ReminderDetailView

urlpatterns = [
    path("reminders", ReminderListCreateView.as_view(), name="reminder-list-create"),
    path("reminders/<int:pk>", ReminderDetailView.as_view(), name="reminder-detail"),
]
