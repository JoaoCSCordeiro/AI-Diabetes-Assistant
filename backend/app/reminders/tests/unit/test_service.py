import unittest
from unittest.mock import MagicMock
from datetime import time, datetime
import django
from django.conf import settings

if not settings.configured:
    settings.configure(
        INSTALLED_APPS=[
            "django.contrib.auth",
            "django.contrib.contenttypes",
            "app.reminders",
            "app.users",
        ],
        AUTH_USER_MODEL="users.User",
        DATABASES={
            "default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}
        },
    )
    django.setup()

from ...service.Service import ReminderService, User
from ...service.IRepository import IReminderRepository
from ...model.Model import Reminder


class TestReminderService(unittest.TestCase):
    def setUp(self):
        self.mock_repo = MagicMock(spec=IReminderRepository)
        self.service = ReminderService(self.mock_repo)
        self.user = User(username="testuser", id=1)

    def test_list_reminders(self):
        # Arrange
        # Use simple date objects for properties accessed by Mapper
        r1 = Reminder(id=1, user=self.user, title="R1")
        # Mocking fields that are expected by Mapper
        r1.notification_time = time(10, 0)
        r1.created_at = datetime(2023, 1, 1, 10, 0, 0)
        r1.updated_at = datetime(2023, 1, 1, 10, 0, 0)

        self.mock_repo.get_user_reminders.return_value = [r1]

        # Act
        result = self.service.list_reminders(self.user)

        # Assert
        self.mock_repo.get_user_reminders.assert_called_once_with(self.user)
        self.assertEqual(len(result), 1)
        self.assertEqual(result[0].title, "R1")

    def test_create_reminder(self):
        # Arrange
        title = "Water"
        n_time = "10:00:00"
        created_reminder = Reminder(id=1, user=self.user, title=title)
        created_reminder.notification_time = time(10, 0, 0)
        created_reminder.created_at = datetime(2023, 1, 1, 10, 0, 0)
        created_reminder.updated_at = datetime(2023, 1, 1, 10, 0, 0)

        self.mock_repo.create_reminder.return_value = created_reminder

        # Act
        result = self.service.create_reminder(self.user, title, n_time)

        # Assert
        self.mock_repo.create_reminder.assert_called_once()
        self.assertEqual(result.title, title)

    def test_get_reminder_found(self):
        # Arrange
        r = Reminder(id=1, user=self.user, title="Test")
        r.notification_time = time(10, 0)
        r.created_at = datetime(2023, 1, 1, 10, 0, 0)
        r.updated_at = datetime(2023, 1, 1, 10, 0, 0)
        self.mock_repo.get_reminder.return_value = r

        # Act
        result = self.service.get_reminder(self.user, 1)

        # Assert
        self.mock_repo.get_reminder.assert_called_once_with(self.user, 1)
        self.assertEqual(result.id, 1)

    def test_update_reminder_success(self):
        # Arrange
        r = Reminder(id=1, user=self.user, title="Old")
        r.notification_time = time(10, 0)
        r.created_at = datetime(2023, 1, 1, 10, 0, 0)
        r.updated_at = datetime(2023, 1, 1, 10, 0, 0)
        self.mock_repo.get_reminder.return_value = r

        updated_r = Reminder(id=1, user=self.user, title="New")
        updated_r.notification_time = time(10, 0)
        updated_r.created_at = datetime(2023, 1, 1, 10, 0, 0)
        updated_r.updated_at = datetime(2023, 1, 1, 10, 0, 0)
        self.mock_repo.update_reminder.return_value = updated_r

        data = {"title": "New"}

        # Act
        result = self.service.update_reminder(self.user, 1, data)

        # Assert
        self.mock_repo.get_reminder.assert_called_with(self.user, 1)
        self.mock_repo.update_reminder.assert_called_with(r, data)
        self.assertEqual(result.title, "New")

    def test_delete_reminder_success(self):
        # Arrange
        r = Reminder(id=1, user=self.user)
        self.mock_repo.get_reminder.return_value = r

        # Act
        result = self.service.delete_reminder(self.user, 1)

        # Assert
        self.mock_repo.delete_reminder.assert_called_once_with(r)
        self.assertTrue(result)
