from dataclasses import dataclass, asdict
from typing import Dict, Any, List


@dataclass(frozen=True)
class ReportSummary:
    avg_glucose: float
    total_injections: int
    definitions_learned: int

    # Optional: Glucose history for graph
    glucose_history: List[Dict[str, Any]] = None

    def to_dict(self) -> Dict[str, Any]:
        data = asdict(self)
        if self.glucose_history is None:
            data["glucose_history"] = []
        return data

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "ReportSummary":
        return cls(
            avg_glucose=data.get("avg_glucose", 0.0),
            total_injections=data.get("total_injections", 0),
            definitions_learned=data.get("definitions_learned", 0),
            glucose_history=data.get("glucose_history", []),
        )
