# python
from typing import Optional
from django.contrib.auth import authenticate
from ..repository.Repository import UserRepository
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError as DjangoValidationError
from django.contrib.auth.password_validation import validate_password as django_validate_password
from django.contrib.auth.models import AbstractBaseUser
from django.contrib.auth.forms import PasswordResetForm
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_decode
from django.utils.encoding import force_str
from django.conf import settings
from .oauth_providers import OAuthProvider

User = get_user_model()

class UserService:
    

    def __init__(self, repo: UserRepository):
        self.repo = repo

    def register(self, username: str, password: str, email: str = "") -> AbstractBaseUser:
        # Enforce Django password validators
        try:
            django_validate_password(password)
        except DjangoValidationError as e:
            # Bubble up a readable error for the view to format
            raise ValueError("; ".join(e.messages))
        username = (username or "").strip()
        if len(username) < 3:
            raise ValueError("username must be at least 3 characters")
        # Normalize email
        email = (email or "").strip().lower()

        return self.repo.create_user(username=username, password=password, email=email)

    def authenticate(self, username: str, password: str) -> Optional[AbstractBaseUser]:
        # Leverage Django's authenticate (returns User or None)
        return authenticate(username=username, password=password)

    def get_user(self, user_id: int) -> Optional[AbstractBaseUser]:
        return self.repo.get_by_id(user_id)

    def request_password_reset(self, email: str, request) -> bool:
        """
        Initiates password reset process by sending email with reset token.
        Returns True if email was sent (or would be sent), False otherwise.
        For security, always returns True even if email doesn't exist.
        """
        email = email.strip().lower()
        
        # Check if user exists (silently fail for security)
        user = self.repo.get_by_email(email)
        if not user:
            # Return True to prevent user enumeration
            return True
        
        # Use Django's PasswordResetForm to handle token generation and email
        form = PasswordResetForm({'email': email})
        if form.is_valid():
            # Custom email template configuration
            form.save(
                request=request,
                use_https=request.is_secure() if request else False,
                email_template_name='users/email/password_reset_email.html',
                subject_template_name='users/email/password_reset_subject.txt',
                from_email=settings.DEFAULT_FROM_EMAIL,
                extra_email_context={
                    'frontend_url': settings.FRONTEND_URL
                }
            )
            return True
        
        return True  # Always return True for security

    def confirm_password_reset(self, uidb64: str, token: str, new_password: str) -> bool:
        """
        Confirms password reset with token and sets new password.
        Returns True if successful, raises ValueError if invalid.
        """
        try:
            # Decode user ID from base64
            uid = force_str(urlsafe_base64_decode(uidb64))
            user = self.repo.get_by_id(int(uid))
        except (TypeError, ValueError, OverflowError):
            raise ValueError("Invalid reset link")
        
        if user is None:
            raise ValueError("Invalid reset link")
        
        # Verify token
        if not default_token_generator.check_token(user, token):
            raise ValueError("Invalid or expired reset link")
        
        # Validate new password
        try:
            django_validate_password(new_password, user=user)
        except DjangoValidationError as e:
            raise ValueError("; ".join(e.messages))
        
        # Set new password
        user.set_password(new_password)
        user.save()
        
        return True

    def authenticate_with_oauth(self, provider: OAuthProvider, id_token: str) -> AbstractBaseUser:
        """
        Authenticates or creates a user using an OAuth provider adapter.
        Returns the authenticated user.
        """
        email = provider.get_email(id_token).strip().lower()
        if not email:
            raise ValueError("Email not provided by OAuth provider")

        user = self.repo.get_by_email(email)
        if user:
            return user

        return self.repo.create_user(username=email, password="", email=email)
