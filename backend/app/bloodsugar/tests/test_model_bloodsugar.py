import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone

from app.bloodsugar.model.Model import BloodSugarLog


User = get_user_model()


@pytest.mark.django_db
def test_blood_sugar_log_to_dict_and_str():
    user = User.objects.create_user(
        username="reader", password="pass123", email="reader@example.com"
    )
    timestamp = timezone.now()

    log = BloodSugarLog.objects.create(
        user=user,
        value=110,
        meal_type="breakfast",
        meal_time="before",
        timestamp=timestamp,
    )

    data = log.to_dict()
    assert data["id"] == log.id
    assert data["user_id"] == user.id
    assert data["value"] == 110
    assert data["meal_type"] == "breakfast"
    assert data["meal_time"] == "before"
    assert data["timestamp"] == timestamp.isoformat()

    as_str = str(log)
    assert user.username in as_str
    assert "110" in as_str
