from django.urls import path
from .views import VitalScanView, ScanHistoryView

urlpatterns = [
    path("analyze/", VitalScanView.as_view(), name="vital-scan"),
    path("history/", ScanHistoryView.as_view(), name="scan-history"),
]
