from django.db import models


class Definition(models.Model):
    term = models.CharField(max_length=200, unique=True)
    explanation = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["term"]
        verbose_name = "Definition"
        verbose_name_plural = "Definitions"

    def __str__(self) -> str:  
        return self.term
