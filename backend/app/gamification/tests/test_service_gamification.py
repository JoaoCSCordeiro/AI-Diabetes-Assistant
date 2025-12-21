import pytest
from datetime import date, timedelta
from django.contrib.auth import get_user_model

from app.gamification.repository.Repository import GamificationRepository
from app.gamification.service.Service import GamificationService
from app.gamification.model.Model import Progress, UserTrophy


User = get_user_model()


@pytest.mark.django_db
def test_record_event_blood_sugar_awards_on_streak():
    repo = GamificationRepository()
    repo.ensure_default_trophies()
    user = User.objects.create_user(
        username="streaker", password="pass123", email="streak@example.com"
    )

    Progress.objects.create(
        user=user,
        code="serie_glicemia_7_dias",
        count=6,
        streak=6,
        last_event_date=date.today() - timedelta(days=1),
    )

    service = GamificationService(repo)
    response = service.record_event(user, "blood_sugar_logged")

    progress = Progress.objects.get(user=user, code="serie_glicemia_7_dias")
    assert progress.count == 7
    assert progress.streak == 7
    assert progress.last_event_date == date.today()

    # Check that the streak trophy is in the awarded list
    awarded_codes = [item["trophy"] for item in response["awarded"]]
    assert "serie_glicemia_7_dias" in awarded_codes

    # Also check that the first log trophy is awarded since it's the first time
    assert "primeiro_registo_glicemia" in awarded_codes

    assert UserTrophy.objects.filter(
        user=user, trophy__code="serie_glicemia_7_dias"
    ).exists()


@pytest.mark.django_db
def test_record_event_module_completed_only_awards_once():
    repo = GamificationRepository()
    repo.ensure_default_trophies()
    user = User.objects.create_user(
        username="moduleuser", password="pass123", email="module@example.com"
    )

    service = GamificationService(repo)

    first = service.record_event(user, "module_completed")
    assert first["awarded"][0]["trophy"] == "modulo_concluido"
    assert UserTrophy.objects.filter(
        user=user, trophy__code="modulo_concluido"
    ).count() == 1

    second = service.record_event(user, "module_completed")
    assert second["awarded"] == []
    progress = Progress.objects.get(user=user, code="modulo_concluido")
    assert progress.count == 2
    assert UserTrophy.objects.filter(
        user=user, trophy__code="modulo_concluido"
    ).count() == 1
