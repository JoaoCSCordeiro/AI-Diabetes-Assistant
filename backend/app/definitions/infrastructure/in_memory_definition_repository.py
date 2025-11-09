from typing import List
from ..domain.definition import Definition
from ..application.definition_service import DefinitionRepository

class InMemoryDefinitionRepository(DefinitionRepository):
    def __init__(self):
        self.definitions = [
            Definition(term="Diabetes Mellitus", explanation="A group of metabolic disorders characterized by high blood sugar levels over a prolonged period."),
            Definition(term="Insulin", explanation="A hormone produced by the pancreas that regulates the amount of glucose in the blood."),
            Definition(term="Glycemic Index", explanation="A relative ranking of carbohydrates in foods according to how they affect blood glucose levels."),
            Definition(term="Hyperglycemia", explanation="A condition in which an excessive amount of glucose circulates in the blood plasma."),
            Definition(term="Hypoglycemia", explanation="A condition in which your blood sugar (glucose) level is lower than normal."),            
            Definition(term="Type 1 Diabetes", explanation="A chronic condition in which the pancreas produces little or no insulin."),
            Definition(term="Type 2 Diabetes", explanation="A chronic condition that affects the way your body processes blood sugar (glucose)."),
            Definition(term="Gestational Diabetes", explanation="A type of diabetes that can develop during pregnancy in women who don't already have diabetes."),
            Definition(term="Diabetic Ketoacidosis (DKA)", explanation="A serious complication of diabetes that occurs when your body produces high levels of blood acids called ketones."),
            Definition(term="Neuropathy", explanation="Damage to nerves outside of the brain and spinal cord (peripheral neuropathy) often caused by high blood sugar levels."),
            Definition(term="Retinopathy", explanation="A diabetes complication that affects eyes, caused by damage to the blood vessels of the light-sensitive tissue at the back of the eye (retina)."),
            Definition(term="Nephropathy", explanation="A progressive kidney disease caused by damage to the capillaries in your kidneys' glomeruli."),
            Definition(term="A1C Test", explanation="A blood test that provides information about a person's average levels of blood glucose over the past 3 months."),
            Definition(term="Continuous Glucose Monitor (CGM)", explanation="A device that tracks your glucose levels throughout the day and night."),
            Definition(term="Insulin Pump", explanation="A small device that delivers insulin continuously throughout the day through a catheter inserted under the skin.")
        ]

    def get_all(self) -> List[Definition]:
        return self.definitions
