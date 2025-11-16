# Expose custom User model so AUTH_USER_MODEL = 'users.User' works.
from .model.Model import User  # noqa: F401
