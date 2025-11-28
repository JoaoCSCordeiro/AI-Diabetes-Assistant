from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenBlacklistView,
)
from ..view.View import (
    RegisterView,
    UserDetailView,
    PasswordChangeView,
    PasswordResetRequestView,
    PasswordResetConfirmView,
    GoogleLoginView,
)

urlpatterns = [
    path('register', RegisterView.as_view(), name='users-register'),
    path('token', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh', TokenRefreshView.as_view(), name='token_refresh'),
    path('getUser', UserDetailView.as_view(), name='users-detail'),
    path('password/change', PasswordChangeView.as_view(), name='password_change'),
    path('password/reset/request', PasswordResetRequestView.as_view(), name='password-reset-request'),
    path('password/reset/confirm', PasswordResetConfirmView.as_view(), name='password-reset-confirm'),
    path('logout', TokenBlacklistView.as_view(), name='token_blacklist'),
    path('auth/google', GoogleLoginView.as_view(), name='google-login'),
]
