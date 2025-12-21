from django.db import models
from django.conf import settings
from .Model import Definition


class Bookmark(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='bookmarks'
    )
    definition = models.ForeignKey(
        Definition, on_delete=models.CASCADE, related_name='bookmarked_by'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'definition')
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.username} bookmarked {self.definition.term}'
