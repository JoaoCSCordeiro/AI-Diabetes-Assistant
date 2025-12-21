from django.urls import path, include

urlpatterns = [
    path("api/", include("definitions.api.Route")),
    path("api/", include("users.api.Route")),
    path("api/", include("bloodsugar.api.Route")),
    path("api/", include("profiles.api.Route")),
    path("api/", include("gamification.api.Route")),
    path("api/friends/", include("friends.api.Route")),
    path("api/", include("insulin.api.Route")),
    path("api/", include("reminders.api.Route")),
    path("api/reports/", include("reports.api.Route")),
    path("accounts/", include("allauth.urls")),
]
