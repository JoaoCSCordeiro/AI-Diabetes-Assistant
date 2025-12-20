from datetime import datetime, timedelta, date
from typing import Dict, Any, List
from django.db import transaction
from django.utils import timezone
from django.contrib.auth import get_user_model

from ..repository.Repository import GamificationRepository
from ..model.Model import Trophy

User = get_user_model()


class GamificationService:
    def __init__(self, repo: GamificationRepository):
        self.repo = repo

    def ensure_bootstrap(self) -> None:
        self.repo.ensure_default_trophies()

    @transaction.atomic
    def record_event(self, user: User, event: str) -> Dict[str, Any]:
        now = timezone.now()
        today = date.today()
        awarded: List[Dict[str, Any]] = []
        if event == "blood_sugar_logged":
            prog = self.repo.get_or_create_progress(user, code="serie_glicemia_7_dias")
            if prog.last_event_date is None:
                prog.streak = 1
            else:
                delta = today - prog.last_event_date
                if delta.days == 0:
                    pass
                elif delta.days == 1:
                    prog.streak += 1
                else:
                    prog.streak = 1
            prog.count += 1
            prog.last_event_date = today
            prog.last_event_at = now
            prog.save()
            trophy = self.repo.get_trophy_by_code("serie_glicemia_7_dias")
            if prog.streak >= trophy.threshold:
                ut = self.repo.award_trophy(user, trophy)
                awarded.append({
                        "trophy": trophy.code,
                        "name": trophy.name,
                        "awarded_at": ut.awarded_at.isoformat(),
                })
        elif event == "module_completed":
            trophy = self.repo.get_trophy_by_code("modulo_concluido")
            prog = self.repo.get_or_create_progress(user, code="modulo_concluido")
            prog.count += 1
            prog.last_event_at = now
            prog.last_event_date = today
            prog.streak = 1
            prog.save()
            prev = self.repo.get_user_trophies(user).filter(trophy=trophy).first()
            if prev is None:
                ut = self.repo.award_trophy(user, trophy)
                awarded.append({
                        "trophy": trophy.code,
                        "name": trophy.name,
                        "awarded_at": ut.awarded_at.isoformat(),
                })

        else:
            pass

        return {"awarded": awarded}

    def get_progress_summary(self, user: User) -> List[Dict[str, Any]]:
        items: List[Dict[str, Any]] = []
        trophies = list(self.repo.get_trophies())
        user_trophies = {ut.trophy.code: ut for ut in self.repo.get_user_trophies(user)}
        for t in trophies:
            code = t.code
            prog = self.repo.get_or_create_progress(user, code=code)
            current_raw = prog.streak if ("streak" in t.requirement_type or "serie" in t.requirement_type) else prog.count
            current = min(current_raw, t.threshold)
            completed = code in user_trophies
            if completed and current >= t.threshold:
                continue
            items.append({
                    "code": code,
                    "name": t.name,
                    "description": t.description,
                    "requirement": t.requirement_type,
                    "threshold": t.threshold,
                    "current": current,
                    "completed": completed,
            })
        return items

    def get_learned_definitions_count(
        self, user_id: int, start_date: date, end_date: date
    ) -> int:
        """
        Returns the number of definitions learned.
        Note: Currently relies on 'modulo_concluido' progress count.
        Since Progress only stores total count and last_update, filtering by date strictly
        returns the total IF it was last updated in range, which is an approximation.
        """
        return self.repo.get_modulo_concluido_count_in_range(
            user_id, start_date, end_date
        )
