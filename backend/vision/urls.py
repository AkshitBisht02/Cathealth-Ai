from django.urls import path
from .views import VisionCheckView

urlpatterns = [
    path("analyze/", VisionCheckView.as_view(), name="vision-check"),
]
