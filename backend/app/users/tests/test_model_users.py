import pytest
from django.db import IntegrityError
from app.users.models import User


@pytest.mark.django_db
def test_create_user():
    """Test creating a user with valid attributes."""
    user = User.objects.create_user(
        username="testuser",
        email="test@example.com",
        password="password123",
        bio="Hello world",
    )
    assert user.username == "testuser"
    assert user.email == "test@example.com"
    assert user.bio == "Hello world"
    assert user.check_password("password123")
    assert str(user) == "testuser"


@pytest.mark.django_db
def test_user_email_unique():
    """Test that the email field is unique."""
    User.objects.create_user(
        username="user1", email="unique@example.com", password="password123"
    )

    with pytest.raises(IntegrityError):
        User.objects.create_user(
            username="user2", email="unique@example.com", password="password456"
        )


@pytest.mark.django_db
def test_user_to_dict():
    """Test the to_dict method."""
    user = User.objects.create_user(
        username="dictuser",
        email="dict@example.com",
        password="password123",
        bio="My bio",
    )

    data = user.to_dict()
    assert data["username"] == "dictuser"
    assert data["email"] == "dict@example.com"
    assert data["bio"] == "My bio"
    assert "id" in data
    assert data["id"] == user.id
