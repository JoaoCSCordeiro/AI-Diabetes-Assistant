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
                "serie_glicemia_7_dias",
                "Série de 7 dias",
                "Registou glicemia durante 7 dias consecutivos",
                "serie_glicemia_7_dias",
                7,
            ),
            (
                "modulo_concluido",
                "Explorador de módulos",
                "Completou um módulo educativo",
                "modulo_concluido",
                1,
            ),
            (
                "primeiro_registo_glicemia",
                "Primeiro Passo",
                "Fez o primeiro registo de glicemia",
                "primeiro_registo_glicemia",
                1,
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

    def get_modulo_concluido_count_in_range(
        self, user_id: int, start_date: date, end_date: date
    ) -> int:
        from django.db.models import Sum

        return (
            Progress.objects.filter(
                user_id=user_id,
                code="modulo_concluido",
                last_event_date__range=(start_date, end_date),
            ).aggregate(Sum("count"))["count__sum"]
            or 0
        )

    def get_trophy_by_code(self, code: str) -> Trophy:
        return Trophy.objects.get(code=code)
