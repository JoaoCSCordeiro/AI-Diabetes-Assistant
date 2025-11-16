from django.urls import path
from ..view.View import register, token, getUser,logoutUser


urlpatterns = [
    path('register', register, name='users-register'),
    path('token', token, name='users-token'),
    path('getUser', getUser, name='users-getUser'),
    path('logout', logoutUser, name='users-logout'),
]
