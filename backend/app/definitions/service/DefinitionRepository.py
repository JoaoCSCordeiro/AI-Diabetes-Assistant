from abc import ABC, abstractmethod
from typing import List
from ..model.Model import Definition


class DefinitionRepository(ABC):
    @abstractmethod
    def get_all(self) -> List[Definition]:
        pass

    @abstractmethod
    def get_by_id(self, definition_id: int) -> Definition | None:
        pass
