from django.urls import path
from ..view.View import get_definitions, chat

urlpatterns = [
    path('definitions', get_definitions, name='definitions'),
    path('chat', chat, name='chat'),
]
