from typing import List
from django.db import ProgrammingError

from ..service.Service import DefinitionRepository
from ..model.Model import Definition


SEED_DEFINITIONS = [
    ("Diabetes Mellitus", "A group of metabolic disorders characterized by high blood sugar levels over a prolonged period."),
    ("Insulin", "A hormone produced by the pancreas that regulates the amount of glucose in the blood."),
    ("Glycemic Index", "A relative ranking of carbohydrates in foods according to how they affect blood glucose levels."),
    ("Hyperglycemia", "A condition in which an excessive amount of glucose circulates in the blood plasma."),
    ("Hypoglycemia", "A condition in which your blood sugar (glucose) level is lower than normal."),
    ("Type 1 Diabetes", "A chronic condition in which the pancreas produces little or no insulin."),
    ("Type 2 Diabetes", "A chronic condition that affects the way your body processes blood sugar (glucose)."),
    ("Gestational Diabetes", "A type of diabetes that can develop during pregnancy in women who don't already have diabetes."),
    ("Diabetic Ketoacidosis (DKA)", "A serious complication of diabetes that occurs when your body produces high levels of blood acids called ketones."),
    ("Neuropathy", "Damage to nerves outside of the brain and spinal cord (peripheral neuropathy) often caused by high blood sugar levels."),
    ("Retinopathy", "A diabetes complication that affects eyes, caused by damage to the blood vessels of the light-sensitive tissue at the back of the eye (retina)."),
    ("Nephropathy", "A progressive kidney disease caused by damage to the capillaries in your kidneys' glomeruli."),
    ("A1C Test", "A blood test that provides information about a person's average levels of blood glucose over the past 3 months."),
    ("Continuous Glucose Monitor (CGM)", "A device that tracks your glucose levels throughout the day and night."),
    ("Insulin Pump", "A small device that delivers insulin continuously throughout the day through a catheter inserted under the skin."),
]


class DjangoDefinitionRepository(DefinitionRepository):
    def __init__(self) -> None:
        self._ensure_seeded()

    def _ensure_seeded(self) -> None:
        try:
            if Definition.objects.exists():
                return
            Definition.objects.bulk_create(
                [Definition(term=term, explanation=explanation) for term, explanation in SEED_DEFINITIONS],
                ignore_conflicts=True,
            )
        except ProgrammingError:
            # Table not ready yet (migration not run). Ignore seeding attempt.
            pass

    def get_all(self) -> List[Definition]:
        return list(Definition.objects.all())
