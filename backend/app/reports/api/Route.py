from django.urls import path
from ..view.View import ReportListCreateView, ReportDetailView, ReportEmailView

urlpatterns = [
    path("", ReportListCreateView.as_view(), name="report-list-create"),
    path("<int:pk>/", ReportDetailView.as_view(), name="report-detail"),
    path("<int:pk>/email/", ReportEmailView.as_view(), name="report-email"),
]
