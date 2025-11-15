from django.urls import path
from ..view.View import register, token, getUser,logoutUser


urlpatterns = [
    # Accept both with and without trailing slash for robustness
    path('register', register),

    path('token', token),

    path('getUser', getUser),

    path('login', token),

    path('logout', logoutUser)
]
