from __future__ import annotations
from typing import Optional, List, Tuple
from django.contrib.auth import get_user_model
from django.db.models import QuerySet
from django.utils import timezone

from ..model.Model import Trophy, UserTrophy, Progress

User = get_user_model()


class GamificationRepository:
    def ensure_default_trophies(self) -> None:
        defaults: List[Tuple[str, str, str, str, int]] = [
            (
                "blood_sugar_streak_7",
                "7-Day Streak",
                "Logged blood sugar for 7 consecutive days",
                "blood_sugar_streak_7",
                7,
            ),
            (
                "module_completion",
                "Module Explorer",
                "Completed an educational module",
                "module_completion",
                1,
            ),
            (
                "reminder_streak_5",
                "On-Time Responder",
                "Responded to 5 reminders in a row",
                "reminder_streak_5",
                5,
            ),
        ]
        for code, name, desc, req_type, thr in defaults:
            Trophy.objects.get_or_create(
                code=code,
                defaults={
                    "name": name,
                    "description": desc,
                    "requirement_type": req_type,
                    "threshold": thr,
                },
            )

    def get_trophies(self) -> QuerySet[Trophy]:
        return Trophy.objects.all()

    def get_user_trophies(self, user: User) -> QuerySet[UserTrophy]:
        return UserTrophy.objects.filter(user=user).select_related("trophy")

    def get_or_create_progress(self, user: User, code: str) -> Progress:
        obj, _ = Progress.objects.get_or_create(user=user, code=code)
        return obj

    def award_trophy(self, user: User, trophy: Trophy) -> UserTrophy:
        ut, created = UserTrophy.objects.get_or_create(user=user, trophy=trophy)
        if created:
            ut.awarded_at = timezone.now()
            ut.save(update_fields=["awarded_at"])
        return ut

  