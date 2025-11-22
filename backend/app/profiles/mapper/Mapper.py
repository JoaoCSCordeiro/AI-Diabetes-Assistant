from typing import Dict, Optional, Any, List
from datetime import datetime
from decimal import Decimal

from ..model.Model import Profile, HealthGoal


class ProfileMapper:
    @staticmethod
    def profile_to_dict(profile: Optional[Profile], include_tip: bool = False, tip: Optional[str] = None) -> Dict:
        if profile is None:
            return {
                "diabetes_type": None,
                "insulin_routine": None,
                "health_goals": [],
                "birth_date": None,
                "age": None,
                "gender": None,
                "weight_kg": None,
                "height_cm": None,
                "date_of_diagnosis": None,
                "activity_level": None,
                "other_medications": None,
                "other_health_conditions": None,
                "critical_high_threshold": 240,
                "critical_low_threshold": 70,
            }

        # Convert health goals to list of dicts
        health_goals = []
        for goal in profile.health_goals.all():
            health_goals.append({
                "category": goal.category,
                "other_text": goal.other_text,
            })

        result = {
            "diabetes_type": profile.diabetes_type,
            "insulin_routine": profile.insulin_routine,
            "health_goals": health_goals,
            "birth_date": profile.birth_date.isoformat() if profile.birth_date else None,
            "age": profile.age,
            "gender": profile.gender,
            "weight_kg": float(profile.weight_kg) if profile.weight_kg else None,
            "height_cm": float(profile.height_cm) if profile.height_cm else None,
            "date_of_diagnosis": profile.date_of_diagnosis.isoformat() if profile.date_of_diagnosis else None,
            "activity_level": profile.activity_level,
            "other_medications": profile.other_medications,
            "other_health_conditions": profile.other_health_conditions,
            "critical_high_threshold": profile.critical_high_threshold,
            "critical_low_threshold": profile.critical_low_threshold,
        }

        if include_tip and tip:
            result["diabetes_tip"] = tip

        return result

    @staticmethod
    def request_to_update_data(request: Any) -> Dict:
        birth_date = None
        if request.birth_date:
            birth_date = datetime.fromisoformat(request.birth_date).date()

        # Convert health goals to list of dicts
        health_goals = []
        if hasattr(request, 'health_goals') and request.health_goals:
            for goal in request.health_goals:
                goal_dict = {"category": goal.category}
                if goal.category == 'other' and goal.other_text:
                    goal_dict["other_text"] = goal.other_text
                health_goals.append(goal_dict)

        update_data = {
            "diabetes_type": request.diabetes_type,
            "insulin_routine": request.insulin_routine,
            "health_goals": health_goals,
            "birth_date": birth_date,
            "gender": request.gender,
            "weight_kg": Decimal(str(request.weight_kg)) if request.weight_kg is not None else None,
            "height_cm": Decimal(str(request.height_cm)) if request.height_cm is not None else None,
            "date_of_diagnosis": datetime.fromisoformat(request.date_of_diagnosis).date() if request.date_of_diagnosis else None,
            "activity_level": request.activity_level,
            "other_medications": request.other_medications,
            "other_health_conditions": request.other_health_conditions,
        }

        if hasattr(request, 'critical_high_threshold') and request.critical_high_threshold is not None:
            update_data['critical_high_threshold'] = request.critical_high_threshold

        if hasattr(request, 'critical_low_threshold') and request.critical_low_threshold is not None:
            update_data['critical_low_threshold'] = request.critical_low_threshold

        return update_data
