import pytest
from decimal import Decimal
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient
from rest_framework import status
from datetime import datetime

from app.insulin.model.Model import InsulinLog

User = get_user_model()


@pytest.fixture
def api_client():
    """Create an API client for testing."""
    return APIClient()


@pytest.fixture
def user():
    """Create a test user."""
    return User.objects.create_user(
        username="testuser",
        password="testpass123",
        email="test@example.com"
    )


@pytest.fixture
def authenticated_client(api_client, user):
    """Create an authenticated API client."""
    api_client.force_authenticate(user=user)
    return api_client


@pytest.fixture
def another_user():
    """Create another test user for isolation tests."""
    return User.objects.create_user(
        username="otheruser",
        password="testpass123",
        email="other@example.com"
    )


@pytest.mark.django_db
class TestInsulinLogListCreateView:
    """Test cases for listing and creating insulin logs."""

    def test_list_insulin_logs_unauthenticated(self, api_client):
        """Test that unauthenticated users cannot access the endpoint."""
        response = api_client.get("/api/insulin-logs/")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_list_insulin_logs_empty(self, authenticated_client):
        """Test listing insulin logs when user has none."""
        response = authenticated_client.get("/api/insulin-logs/")
        assert response.status_code == status.HTTP_200_OK
        assert response.data == []

    def test_list_insulin_logs_with_data(self, authenticated_client, user):
        """Test listing insulin logs returns user's logs."""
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

        response = authenticated_client.get("/api/insulin-logs/")
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) == 2
        assert any(log["id"] == log1.id for log in response.data)
        assert any(log["id"] == log2.id for log in response.data)

    def test_list_insulin_logs_user_isolation(self, authenticated_client, user, another_user):
        """Test that users only see their own insulin logs."""
        # Create logs for both users
        user_log = InsulinLog.objects.create(
            user=user,
            insulin_type="rapid_acting",
            dosage=Decimal("10.0"),
        )
        another_log = InsulinLog.objects.create(
            user=another_user,
            insulin_type="long_acting",
            dosage=Decimal("20.0"),
        )

        response = authenticated_client.get("/api/insulin-logs/")
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) == 1
        assert response.data[0]["id"] == user_log.id
        assert response.data[0]["id"] != another_log.id

    def test_create_insulin_log_unauthenticated(self, api_client):
        """Test that unauthenticated users cannot create logs."""
        response = api_client.post("/api/insulin-logs/", {
            "insulin_type": "rapid_acting",
            "dosage": 10.0,
        })
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_create_insulin_log_valid(self, authenticated_client, user):
        """Test creating a valid insulin log."""
        response = authenticated_client.post("/api/insulin-logs/", {
            "insulin_type": "rapid_acting",
            "dosage": 10.5,
        }, format="json")

        assert response.status_code == status.HTTP_201_CREATED
        assert "message" in response.data
        assert "log" in response.data
        assert response.data["log"]["insulin_type"] == "rapid_acting"
        assert response.data["log"]["dosage"] == 10.5
        assert response.data["log"]["user_id"] == user.id

        # Verify it was saved to database
        log = InsulinLog.objects.get(id=response.data["log"]["id"])
        assert log.user == user
        assert log.insulin_type == "rapid_acting"
        assert log.dosage == Decimal("10.5")

    def test_create_insulin_log_with_timestamp(self, authenticated_client, user):
        """Test creating an insulin log with a custom timestamp."""
        timestamp = "2024-01-15T14:30:00Z"
        response = authenticated_client.post("/api/insulin-logs/", {
            "insulin_type": "long_acting",
            "dosage": 20.0,
            "timestamp": timestamp,
        }, format="json")

        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["log"]["insulin_type"] == "long_acting"

    def test_create_insulin_log_invalid_insulin_type(self, authenticated_client):
        """Test creating a log with invalid insulin type."""
        response = authenticated_client.post("/api/insulin-logs/", {
            "insulin_type": "invalid_type",
            "dosage": 10.0,
        }, format="json")

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "error" in response.data

    def test_create_insulin_log_invalid_dosage_too_low(self, authenticated_client):
        """Test creating a log with dosage below minimum."""
        response = authenticated_client.post("/api/insulin-logs/", {
            "insulin_type": "rapid_acting",
            "dosage": 0.05,  # Below minimum of 0.1
        }, format="json")

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "error" in response.data

    def test_create_insulin_log_invalid_dosage_too_high(self, authenticated_client):
        """Test creating a log with dosage above maximum."""
        response = authenticated_client.post("/api/insulin-logs/", {
            "insulin_type": "rapid_acting",
            "dosage": 250.0,  # Above maximum of 200.0
        }, format="json")

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "error" in response.data

    def test_create_insulin_log_missing_fields(self, authenticated_client):
        """Test creating a log with missing required fields."""
        response = authenticated_client.post("/api/insulin-logs/", {
            "insulin_type": "rapid_acting",
            # Missing dosage
        }, format="json")

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "error" in response.data

    def test_create_insulin_log_invalid_timestamp_format(self, authenticated_client):
        """Test creating a log with invalid timestamp format."""
        response = authenticated_client.post("/api/insulin-logs/", {
            "insulin_type": "rapid_acting",
            "dosage": 10.0,
            "timestamp": "invalid-date",
        }, format="json")

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "error" in response.data


@pytest.mark.django_db
class TestInsulinLogDetailView:
    """Test cases for retrieving, updating, and deleting individual insulin logs."""

    def test_get_insulin_log_unauthenticated(self, api_client, user):
        """Test that unauthenticated users cannot access logs."""
        log = InsulinLog.objects.create(
            user=user,
            insulin_type="rapid_acting",
            dosage=Decimal("10.0"),
        )
        response = api_client.get(f"/api/insulin-logs/{log.id}/")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_get_insulin_log_not_found(self, authenticated_client):
        """Test getting a non-existent insulin log."""
        response = authenticated_client.get("/api/insulin-logs/99999/")
        assert response.status_code == status.HTTP_404_NOT_FOUND
        assert "error" in response.data

    def test_get_insulin_log_success(self, authenticated_client, user):
        """Test successfully retrieving an insulin log."""
        log = InsulinLog.objects.create(
            user=user,
            insulin_type="rapid_acting",
            dosage=Decimal("10.5"),
            timestamp=timezone.now(),
        )

        response = authenticated_client.get(f"/api/insulin-logs/{log.id}/")
        assert response.status_code == status.HTTP_200_OK
        assert response.data["id"] == log.id
        assert response.data["insulin_type"] == "rapid_acting"
        assert response.data["dosage"] == 10.5

    def test_get_insulin_log_user_isolation(self, authenticated_client, user, another_user):
        """Test that users cannot access other users' logs."""
        other_log = InsulinLog.objects.create(
            user=another_user,
            insulin_type="long_acting",
            dosage=Decimal("20.0"),
        )

        response = authenticated_client.get(f"/api/insulin-logs/{other_log.id}/")
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_update_insulin_log_unauthenticated(self, api_client, user):
        """Test that unauthenticated users cannot update logs."""
        log = InsulinLog.objects.create(
            user=user,
            insulin_type="rapid_acting",
            dosage=Decimal("10.0"),
        )
        response = api_client.put(f"/api/insulin-logs/{log.id}/", {
            "dosage": 15.0,
        }, format="json")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_update_insulin_log_not_found(self, authenticated_client):
        """Test updating a non-existent insulin log."""
        response = authenticated_client.put("/api/insulin-logs/99999/", {
            "dosage": 15.0,
        }, format="json")
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_update_insulin_log_success(self, authenticated_client, user):
        """Test successfully updating an insulin log."""
        log = InsulinLog.objects.create(
            user=user,
            insulin_type="rapid_acting",
            dosage=Decimal("10.0"),
        )

        response = authenticated_client.put(f"/api/insulin-logs/{log.id}/", {
            "insulin_type": "long_acting",
            "dosage": 20.0,
        }, format="json")

        assert response.status_code == status.HTTP_200_OK
        assert "message" in response.data
        assert response.data["log"]["insulin_type"] == "long_acting"
        assert response.data["log"]["dosage"] == 20.0

        # Verify it was updated in database
        log.refresh_from_db()
        assert log.insulin_type == "long_acting"
        assert log.dosage == Decimal("20.0")

    def test_update_insulin_log_partial(self, authenticated_client, user):
        """Test partially updating an insulin log (only dosage)."""
        log = InsulinLog.objects.create(
            user=user,
            insulin_type="rapid_acting",
            dosage=Decimal("10.0"),
        )

        response = authenticated_client.put(f"/api/insulin-logs/{log.id}/", {
            "dosage": 15.0,
        }, format="json")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["log"]["dosage"] == 15.0
        assert response.data["log"]["insulin_type"] == "rapid_acting"  # Unchanged

    def test_update_insulin_log_user_isolation(self, authenticated_client, user, another_user):
        """Test that users cannot update other users' logs."""
        other_log = InsulinLog.objects.create(
            user=another_user,
            insulin_type="rapid_acting",
            dosage=Decimal("10.0"),
        )

        response = authenticated_client.put(f"/api/insulin-logs/{other_log.id}/", {
            "dosage": 15.0,
        }, format="json")
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_update_insulin_log_invalid_dosage(self, authenticated_client, user):
        """Test updating with invalid dosage."""
        log = InsulinLog.objects.create(
            user=user,
            insulin_type="rapid_acting",
            dosage=Decimal("10.0"),
        )

        response = authenticated_client.put(f"/api/insulin-logs/{log.id}/", {
            "dosage": 250.0,  # Above maximum
        }, format="json")

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "error" in response.data

    def test_delete_insulin_log_unauthenticated(self, api_client, user):
        """Test that unauthenticated users cannot delete logs."""
        log = InsulinLog.objects.create(
            user=user,
            insulin_type="rapid_acting",
            dosage=Decimal("10.0"),
        )
        response = api_client.delete(f"/api/insulin-logs/{log.id}/")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_delete_insulin_log_not_found(self, authenticated_client):
        """Test deleting a non-existent insulin log."""
        response = authenticated_client.delete("/api/insulin-logs/99999/")
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_delete_insulin_log_success(self, authenticated_client, user):
        """Test successfully deleting an insulin log."""
        log = InsulinLog.objects.create(
            user=user,
            insulin_type="rapid_acting",
            dosage=Decimal("10.0"),
        )

        response = authenticated_client.delete(f"/api/insulin-logs/{log.id}/")
        assert response.status_code == status.HTTP_200_OK
        assert "message" in response.data

        # Verify it was deleted from database
        assert not InsulinLog.objects.filter(id=log.id).exists()

    def test_delete_insulin_log_user_isolation(self, authenticated_client, user, another_user):
        """Test that users cannot delete other users' logs."""
        other_log = InsulinLog.objects.create(
            user=another_user,
            insulin_type="rapid_acting",
            dosage=Decimal("10.0"),
        )

        response = authenticated_client.delete(f"/api/insulin-logs/{other_log.id}/")
        assert response.status_code == status.HTTP_404_NOT_FOUND

        # Verify the log still exists
        assert InsulinLog.objects.filter(id=other_log.id).exists()

