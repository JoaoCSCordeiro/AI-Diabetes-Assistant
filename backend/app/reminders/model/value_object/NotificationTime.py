from dataclasses import dataclass
from datetime import time


@dataclass(frozen=True)
class NotificationTime:
    value: time

    def __post_init__(self):
        if self.value is None:
            raise ValueError("Notification time cannot be None.")
