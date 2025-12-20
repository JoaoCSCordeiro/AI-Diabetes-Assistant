from dataclasses import dataclass
from typing import Optional


@dataclass
class GenerateReportRequestDTO:
    type: str
    date: Optional[str] = None
