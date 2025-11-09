from fastapi import APIRouter
from typing import List
from ..domain.definition import Definition
from ..application.definition_service import DefinitionService
from ..infrastructure.in_memory_definition_repository import InMemoryDefinitionRepository

router = APIRouter()

repository = InMemoryDefinitionRepository()
service = DefinitionService(repository)

@router.get("/definitions", response_model=List[Definition])
def get_definitions():
    return service.get_all_definitions()
