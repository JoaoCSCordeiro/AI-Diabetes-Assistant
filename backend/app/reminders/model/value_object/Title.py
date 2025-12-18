from dataclasses import dataclass


@dataclass(frozen=True)
class Title:
    value: str

    def __post_init__(self):
        if not self.value:
            raise ValueError("Title cannot be empty.")
        if len(self.value) > 255:
            raise ValueError("Title cannot be longer than 255 characters.")
