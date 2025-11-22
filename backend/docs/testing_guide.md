# Testing Guide

This guide explains how to write and run tests for this project using `pytest`.

## Prerequisites

Ensure you have the necessary testing dependencies installed:

- `pytest`
- `pytest-django`
- `pytest-mock`

## Configuration

### Database

The project is configured to use PostgreSQL by default (via Docker). For local testing, you should use SQLite to avoid connection errors.
Set the `DATABASE_URL` environment variable when running tests:

**Windows (PowerShell):**

```powershell
$env:DATABASE_URL='sqlite:///db.sqlite3'; pytest
```

**Linux/macOS:**

```bash
DATABASE_URL=sqlite:///db.sqlite3 pytest
```

Alternatively, create a `.env` file in the `backend` directory with:

```ini
DATABASE_URL=sqlite:///db.sqlite3
```

## Running Tests

To run all tests in the project:

```bash
pytest
```

To run tests for a specific app:

```bash
pytest app/users/
```

To run a specific test file:

```bash
pytest app/users/tests/test_model.py
```

## Writing Tests

### File Structure

We follow a structured approach for organizing tests. Each Django app should have a `tests` folder containing test files.

```text
backend/
└── app/
    └── users/
        ├── models.py
        ├── views.py
        └── tests/
            ├── __init__.py
            ├── test_model.py    # Tests for models.py
            ├── test_views.py    # Tests for views.py
            └── ...
```

### Naming Conventions

- **Test Files**: Must start with `test_` (e.g., `test_model.py`).
- **Test Functions**: Must start with `test_` (e.g., `def test_create_user():`).
- **Test Classes**: Must start with `Test` (e.g., `class TestUserModel:`).

### Example: Testing a Model

```python
import pytest
from app.users.models import User

@pytest.mark.django_db
def test_create_user():
    user = User.objects.create_user(username="test", email="test@example.com")
    assert user.username == "test"
    assert user.email == "test@example.com"
```
