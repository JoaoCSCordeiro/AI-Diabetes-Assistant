from django.urls import path
from ..view.View import GetProfileView, UpdateProfileView

urlpatterns = [
    path("getProfile", GetProfileView.as_view(), name="profile-get"),
    path("updateProfile", UpdateProfileView.as_view(), name="profile-update"),
]
