from django.db import models


# python
from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    # Ensure emails are unique across users (DB constraint requires migration)
    email = models.EmailField(blank=False, unique=True)
    bio = models.TextField(blank=True)

    def to_dict(self):
        return {
            "id": self.id,
            "username": self.username,
            "email": self.email,
            "bio": self.bio,
        }
