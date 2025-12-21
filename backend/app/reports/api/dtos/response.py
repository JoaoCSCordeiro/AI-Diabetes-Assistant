from dataclasses import dataclass
from typing import Dict, Any, List


@dataclass
class ReportSummaryDTO:
    avg_glucose: float
    total_injections: int
    definitions_learned: int
    glucose_history: List[Dict[str, Any]]


@dataclass
class ReportDTO:
    id: int
    user_id: int
    start_date: str
    end_date: str
    created_at: str
    period_type: str
    summary_data: ReportSummaryDTO
