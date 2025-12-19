from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from ..api.serializers import (
    RegisterSerializer,
    UserSerializer,
    PasswordChangeSerializer,
    PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer,
    GoogleAuthSerializer,
)
from django.contrib.auth import get_user_model
from ..service.Service import UserService
from ..repository.Repository import UserRepository
from .configuration import get_user_service, get_oauth_provider
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = RegisterSerializer

class UserDetailView(generics.RetrieveAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user

class PasswordChangeView(generics.UpdateAPIView):
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = PasswordChangeSerializer

    def update(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"detail": "Password has been changed."}, status=status.HTTP_200_OK)

class PasswordResetRequestView(APIView):
    permission_classes = (permissions.AllowAny,)
    
    def post(self, request):
        """
        Request a password reset email.
        Always returns success to prevent user enumeration.
        """
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Initialize service via configuration
        user_service = get_user_service()
        
        # Send password reset email
        user_service.request_password_reset(
            email=serializer.validated_data['email'],
            request=request
        )
        
        return Response(
            {"detail": "If an account exists with this email, a password reset link has been sent."},
            status=status.HTTP_200_OK
        )

class PasswordResetConfirmView(APIView):
    permission_classes = (permissions.AllowAny,)
    
    def post(self, request):
        """
        Confirm password reset with token and set new password.
        """
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Initialize service via configuration
        user_service = get_user_service()
        
        try:
            user_service.confirm_password_reset(
                uidb64=serializer.validated_data['uidb64'],
                token=serializer.validated_data['token'],
                new_password=serializer.validated_data['new_password']
            )
            return Response({"detail": "Password has been reset successfully."}, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class GoogleLoginView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        serializer = GoogleAuthSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        raw_id_token = serializer.validated_data["id_token"]

        user_service = get_user_service()
        provider = get_oauth_provider()

        try:
            user = user_service.authenticate_with_oauth(provider, raw_id_token)
        except ValueError as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)

        refresh = RefreshToken.for_user(user)

        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            },
            status=status.HTTP_200_OK,
        )
