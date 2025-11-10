from typing import List
from ..service.Service import DefinitionRepository
from ..model.Model import Definition
from django.db import connection
from django.db.utils import ProgrammingError

# Seed data migrated from deleted Django migration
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
    """Repository implementation backed by Django ORM.

    If no definitions exist (fresh database with migrations removed), it will
    automatically seed the initial set so the API does not return empty.
    """

    def _ensure_table(self) -> None:
        # Create table if it doesn't exist (since we removed migrations)
        table_name = Definition._meta.db_table
        existing = connection.introspection.table_names()
        if table_name not in existing:
            with connection.schema_editor() as schema_editor:
                schema_editor.create_model(Definition)

    def _seed_if_empty(self) -> None:
        try:
            # Fast path if table exists
            if Definition.objects.exists():
                return
        except ProgrammingError:
            # Table doesn't exist yet; create it and continue
            self._ensure_table()
        for term, explanation in SEED_DEFINITIONS:
            Definition.objects.get_or_create(term=term, defaults={"explanation": explanation})

    def get_all(self) -> List[Definition]:
        self._seed_if_empty()
        return list(Definition.objects.all())
