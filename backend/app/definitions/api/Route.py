from django.urls import path
from ..view.View import health, get_definitions, chat

urlpatterns = [
    path('health', health, name='health'),
    path('definitions', get_definitions, name='definitions'),
    path('chat', chat, name='chat'),
]
