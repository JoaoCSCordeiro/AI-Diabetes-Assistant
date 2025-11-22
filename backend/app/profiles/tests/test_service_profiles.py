from datetime import date, timedelta

from app.profiles.service.RepositoryInterface import ProfileRepository
from app.profiles.service.Service import ProfileService


def test_generate_diabetes_tip_uses_profile_context(mocker):
    today = date.today()
    diagnosis_date = today - timedelta(days=365 * 6)

    health_goals = mocker.Mock()
    health_goals.all.return_value = [
        mocker.Mock(category="blood_sugar_control", other_text=None),
    ]

    profile = mocker.Mock(
        diabetes_type="type2",
        activity_level="sedentary",
        health_goals=health_goals,
        age=65,
        weight_kg=80,
        height_cm=170,
        date_of_diagnosis=diagnosis_date,
        insulin_routine="basal",
        other_medications="metformin",
        other_health_conditions="hypertension",
    )
    repository = mocker.create_autospec(ProfileRepository, instance=True)
    service = ProfileService(repository=repository)

    mocker.patch("app.profiles.service.Service.random.choice", side_effect=lambda seq: seq[-1])

    tip = service._generate_diabetes_tip(profile)

    years_since_diagnosis = today.year - diagnosis_date.year - (
        (today.month, today.day) < (diagnosis_date.month, diagnosis_date.day)
    )
    assert str(years_since_diagnosis) in tip
    assert "Regular screenings" in tip


def test_update_profile_returns_tip(mocker):
    profile = mocker.Mock()
    repository = mocker.create_autospec(ProfileRepository, instance=True)
    repository.get_or_create.return_value = profile
    service = ProfileService(repository)

    mocker.patch.object(service, "_generate_diabetes_tip", return_value="fixed tip")

    result_profile, tip = service.update_profile(user_id=7, activity_level="active")

    assert result_profile is profile
    assert tip == "fixed tip"
    repository.get_or_create.assert_called_once_with(7, activity_level="active")
