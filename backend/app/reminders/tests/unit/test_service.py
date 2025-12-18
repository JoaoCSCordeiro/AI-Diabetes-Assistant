import pytest
from unittest.mock import MagicMock
from datetime import time, datetime
from app.reminders.service.Service import ReminderService
from app.users.models import User
from app.reminders.service.IRepository import IReminderRepository
from app.reminders.model.Model import Reminder


@pytest.fixture
def mock_repo():
    return MagicMock(spec=IReminderRepository)


@pytest.fixture
def user():
    # Create a user instance without saving to DB for unit testing
    return User(username="testuser", id=1)


@pytest.fixture
def service(mock_repo):
    return ReminderService(mock_repo)


def test_list_reminders(service, mock_repo, user):
    # Arrange
    r1 = Reminder(id=1, user=user, title="R1")
    # Mock fields expected by Mapper
    r1.notification_time = time(10, 0)
    r1.created_at = datetime(2023, 1, 1, 10, 0, 0)
    r1.updated_at = datetime(2023, 1, 1, 10, 0, 0)

    mock_repo.get_user_reminders.return_value = [r1]

    # Act
    result = service.list_reminders(user)

    # Assert
    mock_repo.get_user_reminders.assert_called_once_with(user)
    assert len(result) == 1
    assert result[0].title == "R1"


def test_create_reminder(service, mock_repo, user):
    # Arrange
    title = "Water"
    n_time = "10:00:00"
    created_reminder = Reminder(id=1, user=user, title=title)
    created_reminder.notification_time = time(10, 0, 0)
    created_reminder.created_at = datetime(2023, 1, 1, 10, 0, 0)
    created_reminder.updated_at = datetime(2023, 1, 1, 10, 0, 0)

    mock_repo.create_reminder.return_value = created_reminder

    # Act
    result = service.create_reminder(user, title, n_time)

    # Assert
    mock_repo.create_reminder.assert_called_once()
    assert result.title == title


def test_get_reminder_found(service, mock_repo, user):
    # Arrange
    r = Reminder(id=1, user=user, title="Test")
    r.notification_time = time(10, 0)
    r.created_at = datetime(2023, 1, 1, 10, 0, 0)
    r.updated_at = datetime(2023, 1, 1, 10, 0, 0)
    mock_repo.get_reminder.return_value = r

    # Act
    result = service.get_reminder(user, 1)

    # Assert
    mock_repo.get_reminder.assert_called_once_with(user, 1)
    assert result.id == 1


def test_update_reminder_success(service, mock_repo, user):
    # Arrange
    r = Reminder(id=1, user=user, title="Old")
    r.notification_time = time(10, 0)
    r.created_at = datetime(2023, 1, 1, 10, 0, 0)
    r.updated_at = datetime(2023, 1, 1, 10, 0, 0)
    mock_repo.get_reminder.return_value = r

    updated_r = Reminder(id=1, user=user, title="New")
    updated_r.notification_time = time(10, 0)
    updated_r.created_at = datetime(2023, 1, 1, 10, 0, 0)
    updated_r.updated_at = datetime(2023, 1, 1, 10, 0, 0)
    mock_repo.update_reminder.return_value = updated_r

    data = {"title": "New"}

    # Act
    result = service.update_reminder(user, 1, data)

    # Assert
    mock_repo.get_reminder.assert_called_with(user, 1)
    mock_repo.update_reminder.assert_called_with(r, data)
    assert result.title == "New"


def test_delete_reminder_success(service, mock_repo, user):
    # Arrange
    r = Reminder(id=1, user=user)
    mock_repo.get_reminder.return_value = r

    # Act
    result = service.delete_reminder(user, 1)

    # Assert
    mock_repo.delete_reminder.assert_called_once_with(r)
    assert result is True
