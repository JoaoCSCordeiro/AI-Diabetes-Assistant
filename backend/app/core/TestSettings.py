from .Settings import *
import os

BASE_DIR = Path(__file__).resolve().parent.parent

# Override Database to use SQLite for tests
# This ensures we don't try to connect to the production PostgreSQL database
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR.parent / "db.sqlite3",
    }
}

# Use in-memory email backend for tests
EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"

# Disable password hashing for faster tests
PASSWORD_HASHERS = [
    "django.contrib.auth.hashers.MD5PasswordHasher",
]

# Use explicit AppConfig for users to ensure proper app initialization
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "corsheaders",
    "app.definitions.apps.TestDefinitionsConfig",
    "app.users",
    "app.bloodsugar",
    "app.gamification.configuration.configuration.TestGamificationConfig",
    "app.profiles",
    "app.insulin.apps.TestInsulinConfig",
    "app.reminders",
    "app.reports",
]
