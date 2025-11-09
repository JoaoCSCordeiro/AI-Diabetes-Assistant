from abc import ABC, abstractmethod
from typing import List
from ..domain.definition import Definition

class DefinitionRepository(ABC):
    @abstractmethod
    def get_all(self) -> List[Definition]:
        pass

class DefinitionService:
    def __init__(self, repository: DefinitionRepository):
        self.repository = repository

    def get_all_definitions(self) -> List[Definition]:
        return self.repository.get_all()
