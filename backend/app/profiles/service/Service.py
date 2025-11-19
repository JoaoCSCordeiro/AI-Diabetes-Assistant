from typing import Optional, Tuple
from datetime import date, datetime
from decimal import Decimal
import random

from ..model.Model import Profile
from .RepositoryInterface import ProfileRepository


class ProfileService:
    def __init__(self, repository: ProfileRepository):
        self.repository = repository

    def _generate_diabetes_tip(self, profile: Profile) -> str:
        tips = []

        # Access profile attributes directly
        diabetes_type = profile.diabetes_type
        activity_level = profile.activity_level
        health_goal_category = profile.health_goal_category
        health_goals_other = profile.health_goals_other
        age = profile.age
        weight_kg = profile.weight_kg
        height_cm = profile.height_cm
        date_of_diagnosis = profile.date_of_diagnosis
        insulin_routine = profile.insulin_routine
        other_medications = profile.other_medications
        other_health_conditions = profile.other_health_conditions

        if diabetes_type == 'type1':
            tips.append("For Type 1 Diabetes, consistent carbohydrate counting is key for insulin dosing. Always monitor your blood sugar closely!")
        elif diabetes_type == 'type2':
            tips.append("If you have Type 2 Diabetes, focusing on a balanced diet with controlled portions and regular physical activity can significantly improve blood sugar management.")
        elif diabetes_type == 'gestational':
            tips.append("For Gestational Diabetes, managing blood sugar through diet and exercise is crucial for both you and your baby's health. Consult your doctor regularly.")
        else:
            tips.append("Understanding your specific diabetes type is important for tailored management. Discuss this with your healthcare provider.")

        if activity_level in ['sedentary', 'light']:
            tips.append("Increasing your physical activity, even with short walks, can greatly help with blood sugar control and overall well-being.")
        elif activity_level in ['active', 'very_active']:
            tips.append("Great job staying active! Remember to monitor your blood sugar before and after exercise, and adjust your food or insulin as needed to prevent lows.")

        if health_goal_category:
            if health_goal_category == 'blood_sugar_control':
                tips.append("Focusing on blood sugar control is essential! Regular monitoring, consistent meal timing, and medication adherence are key strategies.")
            elif health_goal_category == 'weight_management':
                tips.append("Weight management can significantly improve diabetes control. Even a 5-10% weight loss can make a big difference in blood sugar levels.")
            elif health_goal_category == 'medication_adherence':
                tips.append("Medication adherence is crucial for diabetes management. Taking medications as prescribed helps maintain stable blood sugar levels.")
            elif health_goal_category == 'lifestyle_improvement':
                tips.append("Lifestyle improvements like regular exercise, healthy eating, and stress management can greatly benefit your diabetes management.")
            elif health_goal_category == 'other' and health_goals_other:
                tips.append(f"Keep working towards your health goal: \"{health_goals_other}\". Breaking it into smaller steps can make it more achievable.")
        else:
            tips.append("Consider setting clear health goals! They can provide direction and motivation for managing your diabetes effectively.")

        if age and age < 30:
            tips.append("As a younger individual with diabetes, consistent monitoring and proactive management can help prevent long-term complications.")
        elif age and age >= 60:
            tips.append("For older adults with diabetes, regular check-ups and medication reviews are important to manage potential age-related health changes.")

        if weight_kg and height_cm:
            # Ensure Decimal types are converted for calculation if necessary, or handle Decimal arithmetic
            try:
                bmi = float(weight_kg) / ((float(height_cm) / 100) * (float(height_cm) / 100))
                if bmi > 25:
                    tips.append(f"Your BMI is {bmi:.1f}. Even a small amount of weight loss can significantly improve insulin sensitivity and blood sugar control.")
                elif bmi < 18.5:
                    tips.append(f"Your BMI is {bmi:.1f}. Ensure you're getting adequate nutrition to maintain a healthy weight, which is important for diabetes management.")
            except (TypeError, ValueError):
                pass # Handle cases where conversion fails

        if insulin_routine:
            tips.append("Adhering to your insulin routine consistently is vital. If you have questions or concerns, always consult your doctor or diabetes educator.")

        if other_medications:
            tips.append("Remember to discuss all your medications, including over-the-counter drugs and supplements, with your doctor to avoid interactions that could affect your diabetes.")

        if other_health_conditions:
            tips.append("Managing co-existing health conditions alongside diabetes is important. Work closely with your healthcare team for integrated care.")

        if date_of_diagnosis:
            try:
                diagnosis_date = date_of_diagnosis # It's already a date object from the model
                now = date.today()
                years_since_diagnosis = now.year - diagnosis_date.year - ((now.month, now.day) < (diagnosis_date.month, diagnosis_date.day))
                if years_since_diagnosis >= 5:
                    tips.append(f"You've been managing diabetes for {years_since_diagnosis} years! Regular screenings for complications (eyes, kidneys, feet) are especially important.")
            except (TypeError, ValueError):
                pass # Handle cases where date is invalid or None

        # Fallback tip if no specific tips are generated
        if not tips:
            tips.append("Regularly check your blood sugar, eat a balanced diet, and stay active for better diabetes management. Consult your healthcare provider for personalized advice.")

        return random.choice(tips)

    def get_profile(self, user_id: int) -> Optional[Profile]:
        return self.repository.get_by_user_id(user_id)

    def update_profile(self, user_id: int, **kwargs) -> Tuple[Profile, str]:
        profile = self.repository.get_or_create(user_id, **kwargs)
        tip = self._generate_diabetes_tip(profile)
        return profile, tip
