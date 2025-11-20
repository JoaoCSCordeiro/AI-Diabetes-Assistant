from django.urls import path
from ..view.View import record_event, list_trophies, my_trophies, progress


urlpatterns = [
    path('gamification/event', record_event, name='gami-record-event'),
    path('gamification/trophies', list_trophies, name='gami-list-trophies'),
    path('gamification/my-trophies', my_trophies, name='gami-my-trophies'),
    path('gamification/progress', progress, name='gami-progress'),
    # notifications path removed
]
