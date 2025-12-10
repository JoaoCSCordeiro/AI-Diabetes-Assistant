from django.apps import AppConfig


class InsulinConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'insulin'


class TestInsulinConfig(InsulinConfig):
    name = 'app.insulin'

