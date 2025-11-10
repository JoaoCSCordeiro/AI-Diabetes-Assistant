from django.urls import path, include

urlpatterns = [
    path('api/', include('definitions.api.Route')),
]
