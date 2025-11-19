from django.urls import path
from ..view.View import blood_sugar_logs, blood_sugar_log_detail, blood_sugar_patterns

urlpatterns = [
    path('blood-sugar-logs/', blood_sugar_logs, name='blood-sugar-logs'),
    path('blood-sugar-logs/<int:log_id>/', blood_sugar_log_detail, name='blood-sugar-log-detail'),
    path('blood-sugar-patterns/', blood_sugar_patterns, name='blood-sugar-patterns'),
]
