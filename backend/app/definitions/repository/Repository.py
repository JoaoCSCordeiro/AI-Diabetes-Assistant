from typing import List
from django.db import ProgrammingError
from django.conf import settings
from ..service.Service import DefinitionRepository, BookmarkRepository
from ..model.Model import Definition, Bookmark

User = settings.AUTH_USER_MODEL

SEED_DEFINITIONS = [
    ("Diabetes Mellitus", "Grupo de distúrbios metabólicos caracterizados por níveis elevados de glicemia por período prolongado."),
    ("Insulina", "Hormona produzida pelo pâncreas que regula a quantidade de glicose no sangue."),
    ("Índice glicémico", "Classificação relativa de hidratos de carbono conforme o impacto na glicemia."),
    ("Hiperglicemia", "Condição em que uma quantidade excessiva de glicose circula no sangue."),
    ("Hipoglicemia", "Condição em que o nível de glicemia está abaixo do normal."),
    ("Diabetes Tipo 1", "Condição crónica em que o pâncreas produz pouca ou nenhuma insulina."),
    ("Diabetes Tipo 2", "Condição crónica que afeta a forma como o corpo processa a glicose."),
    ("Diabetes gestacional", "Tipo de diabetes que pode surgir durante a gravidez em mulheres sem diabetes prévia."),
    ("Cetoacidose diabética (CAD)", "Complicação grave em que o corpo produz níveis elevados de cetonas."),
    ("Neuropatia", "Lesão dos nervos periféricos frequentemente causada por glicemia elevada."),
    ("Retinopatia", "Complicação da diabetes que afeta os olhos, danificando vasos da retina."),
    ("Nefropatia", "Doença renal progressiva causada por lesão dos glomérulos."),
    ("Teste A1C", "Exame que informa a média da glicemia nos últimos ~3 meses."),
    ("Monitor Contínuo de Glicose (CGM)", "Dispositivo que rastreia os níveis de glicose ao longo do dia e da noite."),
    ("Bomba de insulina", "Dispositivo pequeno que fornece insulina continuamente através de um cateter sob a pele."),
]


class DjangoDefinitionRepository(DefinitionRepository):
    def __init__(self) -> None:
        self._ensure_seeded()

    def _ensure_seeded(self) -> None:
        try:
            if Definition.objects.exists():
                return
            Definition.objects.bulk_create(
                [Definition(term=term, explanation=explanation) for term, explanation in SEED_DEFINITIONS],
                ignore_conflicts=True,
            )
        except ProgrammingError:
            # Table not ready yet (migration not run). Ignore seeding attempt.
            pass

    def get_all(self) -> List[Definition]:
        return list(Definition.objects.all())

    def get_by_id(self, definition_id: int) -> Definition | None:
        try:
            return Definition.objects.get(pk=definition_id)
        except Definition.DoesNotExist:
            return None


class DjangoBookmarkRepository(BookmarkRepository):
    def add_bookmark(self, user: User, definition: Definition) -> Bookmark:
        bookmark, _ = Bookmark.objects.get_or_create(user=user, definition=definition)
        return bookmark

    def remove_bookmark(self, user: User, definition: Definition) -> None:
        Bookmark.objects.filter(user=user, definition=definition).delete()

    def get_user_bookmarks(self, user: User) -> List[Bookmark]:
        return list(Bookmark.objects.filter(user=user).select_related('definition'))

    def get_bookmark(self, user: User, definition: Definition) -> Bookmark | None:
        try:
            return Bookmark.objects.get(user=user, definition=definition)
        except Bookmark.DoesNotExist:
            return None
