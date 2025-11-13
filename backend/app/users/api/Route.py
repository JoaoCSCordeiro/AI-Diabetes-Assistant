from django.urls import path
from ..view.View import register, token, me

urlpatterns = [
    path('register/', register, name='users-register'),
    path('token/', token, name='users-token'),
    path('me/', me, name='users-me'),
]
