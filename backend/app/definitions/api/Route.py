from django.urls import path
from ..view.View import health, get_definitions, chat, definition

urlpatterns = [
    path('health', health, name='health'),
    path('definitions', get_definitions, name='definitions'),
    path('definition', definition, name='definition'),
    path('chat', chat, name='chat'),
]
