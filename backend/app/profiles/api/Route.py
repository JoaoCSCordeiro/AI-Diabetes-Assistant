from django.urls import path
from ..view.View import get_profile, update_profile

urlpatterns = [
    path('getProfile', get_profile, name='profile-get'),
    path('updateProfile', update_profile, name='profile-update'),
]

