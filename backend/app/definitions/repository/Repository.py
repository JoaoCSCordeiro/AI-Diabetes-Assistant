from typing import List
from ..service.DefinitionRepository import DefinitionRepository
from ..model.Model import Definition


class DjangoDefinitionRepository(DefinitionRepository):
    def get_all(self) -> List[Definition]:
        return list(Definition.objects.all())

    def get_by_id(self, definition_id: int) -> Definition | None:
        try:
            return Definition.objects.get(pk=definition_id)
        except Definition.DoesNotExist:
            return None
