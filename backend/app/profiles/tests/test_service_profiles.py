import random
from datetime import date, timedelta
from types import SimpleNamespace

import pytest

from app.profiles.service.Service import ProfileService
from app.profiles.service.RepositoryInterface import ProfileRepository


class DummyGoals:
    def __init__(self, goals):
        self._goals = goals

    def all(self):
        return self._goals


class DummyProfile:
    def __init__(
        self,
        diabetes_type=None,
        activity_level=None,
        health_goals=None,
        age=None,
        weight_kg=None,
        height_cm=None,
        date_of_diagnosis=None,
        insulin_routine=None,
        other_medications=None,
        other_health_conditions=None,
    ):
        self.diabetes_type = diabetes_type
        self.activity_level = activity_level
        self.health_goals = DummyGoals(health_goals or [])
        self.age = age
        self.weight_kg = weight_kg
        self.height_cm = height_cm
        self.date_of_diagnosis = date_of_diagnosis
        self.insulin_routine = insulin_routine
        self.other_medications = other_medications
        self.other_health_conditions = other_health_conditions


class DummyProfileRepository(ProfileRepository):
    def __init__(self, profile):
        self.profile = profile
        self.get_or_create_called = False
        self.called_with = None

    def get_by_user_id(self, user_id: int):
        return None

    def create(self, user_id: int, **kwargs):
        raise NotImplementedError

    def update(self, user_id: int, **kwargs):
        raise NotImplementedError

    def get_or_create(self, user_id: int, **kwargs):
        self.get_or_create_called = True
        self.called_with = (user_id, kwargs)
        return self.profile


def test_generate_diabetes_tip_uses_profile_context(monkeypatch):
    today = date.today()
    diagnosis_date = today - timedelta(days=365 * 6)
    profile = DummyProfile(
        diabetes_type="type2",
        activity_level="sedentary",
        health_goals=[SimpleNamespace(category="blood_sugar_control", other_text=None)],
        age=65,
        weight_kg=80,
        height_cm=170,
        date_of_diagnosis=diagnosis_date,
        insulin_routine="basal",
        other_medications="metformin",
        other_health_conditions="hypertension",
    )
    service = ProfileService(repository=None)

    monkeypatch.setattr(random, "choice", lambda seq: seq[-1])

    tip = service._generate_diabetes_tip(profile)

    years_since_diagnosis = today.year - diagnosis_date.year - (
        (today.month, today.day) < (diagnosis_date.month, diagnosis_date.day)
    )
    assert str(years_since_diagnosis) in tip
    assert "Regular screenings" in tip


def test_update_profile_returns_tip(monkeypatch):
    profile = DummyProfile()
    repo = DummyProfileRepository(profile)
    service = ProfileService(repo)

    monkeypatch.setattr(random, "choice", lambda seq: "fixed tip")

    result_profile, tip = service.update_profile(user_id=7, activity_level="active")

    assert result_profile is profile
    assert tip == "fixed tip"
    assert repo.get_or_create_called is True
    assert repo.called_with[0] == 7
    assert repo.called_with[1]["activity_level"] == "active"
