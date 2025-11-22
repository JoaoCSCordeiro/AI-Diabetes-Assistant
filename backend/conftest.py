import sys
import os
import django

# Get the backend directory (where conftest.py is)
backend_dir = os.path.abspath(os.path.dirname(__file__))

# Add backend/app to sys.path so 'users', 'core', 'definitions' can be imported directly
sys.path.insert(0, os.path.join(backend_dir, "app"))

# Add backend to sys.path so 'app' module can be found (for app.core.Settings)
sys.path.insert(0, backend_dir)

# Configure Django settings
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "app.core.Settings")

def pytest_configure():
    django.setup()
