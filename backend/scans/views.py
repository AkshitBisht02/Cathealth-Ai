"""VitalScan API endpoints."""
from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.generics import ListAPIView
from .serializers import ScanInputSerializer, ScanLogSerializer
from .services import compute_vitals
from .models import ScanLog


class VitalScanView(APIView):
    """POST /api/v1/scans/analyze/ — Run a VitalScan assessment."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ScanInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data
        result = compute_vitals(
            age_months=data["age"],
            weight_kg=data["weight"],
            temperature_c=data["temperature"],
        )

        # Persist the scan if user is authenticated
        user = request.user if request.user.is_authenticated else None
        scan = ScanLog.objects.create(
            user=user,
            age_months=data["age"],
            weight_kg=data["weight"],
            temperature_c=data["temperature"],
            **result,
        )

        return Response(
            {**result, "scan_id": scan.id},
            status=status.HTTP_200_OK
        )


class ScanHistoryView(ListAPIView):
    """GET /api/v1/scans/history/ — Authenticated user's scan history."""
    serializer_class = ScanLogSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ScanLog.objects.filter(user=self.request.user)
