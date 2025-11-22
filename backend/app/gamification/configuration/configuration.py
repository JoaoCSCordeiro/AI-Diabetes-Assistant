from django.apps import AppConfig
from django.db.models.signals import post_migrate


class GamificationConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "gamification"

    def ready(self):
        from ..repository.Repository import GamificationRepository

        def _ensure_trophies(sender, **kwargs):
            try:
                GamificationRepository().ensure_default_trophies()
            except Exception:
                pass

        post_migrate.connect(_ensure_trophies, sender=self)


class TestGamificationConfig(GamificationConfig):
    name = "app.gamification"
