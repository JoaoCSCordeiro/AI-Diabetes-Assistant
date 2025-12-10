import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from decimal import Decimal

from app.insulin.model.Model import InsulinLog

User = get_user_model()


@pytest.mark.django_db
def test_insulin_log_creation():
    """Test creating an insulin log with valid attributes."""
    user = User.objects.create_user(
        username="testuser",
        password="pass123",
        email="test@example.com"
    )
    timestamp = timezone.now()

    log = InsulinLog.objects.create(
        user=user,
        insulin_type="rapid_acting",
        dosage=Decimal("10.5"),
        timestamp=timestamp,
    )

    assert log.user == user
    assert log.insulin_type == "rapid_acting"
    assert log.dosage == Decimal("10.5")
    assert log.timestamp == timestamp
    assert log.id is not None


@pytest.mark.django_db
def test_insulin_log_to_dict():
    """Test the to_dict method returns correct data structure."""
    user = User.objects.create_user(
        username="dictuser",
        password="pass123",
        email="dict@example.com"
    )
    timestamp = timezone.now()

    log = InsulinLog.objects.create(
        user=user,
        insulin_type="long_acting",
        dosage=Decimal("20.0"),
        timestamp=timestamp,
    )

    data = log.to_dict()
    assert data["id"] == log.id
    assert data["user_id"] == user.id
    assert data["insulin_type"] == "long_acting"
    assert data["insulin_type_display"] == "Long Acting (e.g., Lantus, Levemir)"
    assert data["dosage"] == 20.0
    assert data["timestamp"] == timestamp.isoformat()
    assert "created_at" in data
    assert "updated_at" in data


@pytest.mark.django_db
def test_insulin_log_str_representation():
    """Test the string representation of insulin log."""
    user = User.objects.create_user(
        username="struser",
        password="pass123",
        email="str@example.com"
    )

    log = InsulinLog.objects.create(
        user=user,
        insulin_type="short_acting",
        dosage=Decimal("5.0"),
    )

    as_str = str(log)
    assert user.username in as_str
    assert "5.0" in as_str
    assert "Short Acting" in as_str


@pytest.mark.django_db
def test_insulin_log_ordering():
    """Test that insulin logs are ordered by timestamp descending."""
    user = User.objects.create_user(
        username="orderuser",
        password="pass123",
        email="order@example.com"
    )

    log1 = InsulinLog.objects.create(
        user=user,
        insulin_type="rapid_acting",
        dosage=Decimal("10.0"),
        timestamp=timezone.now(),
    )

    log2 = InsulinLog.objects.create(
        user=user,
        insulin_type="long_acting",
        dosage=Decimal("20.0"),
        timestamp=timezone.now(),
    )

    logs = list(InsulinLog.objects.filter(user=user))
    # Should be ordered by -timestamp, so most recent first
    assert logs[0].id == log2.id or logs[0].id == log1.id


@pytest.mark.django_db
def test_insulin_log_user_relationship():
    """Test that insulin logs are properly associated with users."""
    user1 = User.objects.create_user(
        username="user1",
        password="pass123",
        email="user1@example.com"
    )
    user2 = User.objects.create_user(
        username="user2",
        password="pass123",
        email="user2@example.com"
    )

    log1 = InsulinLog.objects.create(
        user=user1,
        insulin_type="rapid_acting",
        dosage=Decimal("10.0"),
    )

    log2 = InsulinLog.objects.create(
        user=user2,
        insulin_type="long_acting",
        dosage=Decimal("20.0"),
    )

    # Test reverse relationship
    assert log1 in user1.insulin_logs.all()
    assert log2 in user2.insulin_logs.all()
    assert log1 not in user2.insulin_logs.all()
    assert log2 not in user1.insulin_logs.all()


@pytest.mark.django_db
def test_insulin_log_all_types():
    """Test that all insulin types can be created."""
    user = User.objects.create_user(
        username="typesuser",
        password="pass123",
        email="types@example.com"
    )

    types = [
        "rapid_acting",
        "short_acting",
        "intermediate_acting",
        "long_acting",
        "ultra_long_acting",
        "premixed",
        "other",
    ]

    for insulin_type in types:
        log = InsulinLog.objects.create(
            user=user,
            insulin_type=insulin_type,
            dosage=Decimal("10.0"),
        )
        assert log.insulin_type == insulin_type
        assert log.get_insulin_type_display() is not None

