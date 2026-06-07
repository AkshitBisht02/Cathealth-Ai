"""VisionCheck API endpoint."""
import os
import tempfile
from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .services import analyze_image
from .models import VisionScan


class VisionCheckView(APIView):
    """POST /api/v1/vision/analyze/ — Upload image and run VisionCheck."""
    permission_classes = [permissions.AllowAny]
    parser_classes_names = ["multipart/form-data"]

    def post(self, request):
        if "image" not in request.FILES:
            return Response(
                {"error": "No image file provided."},
                status=status.HTTP_400_BAD_REQUEST
            )

        image_file = request.FILES["image"]

        # Validate file type
        allowed_types = ["image/jpeg", "image/png", "image/webp"]
        if image_file.content_type not in allowed_types:
            return Response(
                {"error": "Please upload a JPG, PNG, or WebP image."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Write to temp file for PIL processing
        suffix = os.path.splitext(image_file.name)[1] or ".jpg"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            for chunk in image_file.chunks():
                tmp.write(chunk)
            tmp_path = tmp.name

        try:
            result = analyze_image(tmp_path)
        finally:
            os.unlink(tmp_path)

        # Persist with the uploaded file
        user = request.user if request.user.is_authenticated else None
        # Re-seek the file (Django keeps it in memory)
        image_file.seek(0)
        scan = VisionScan.objects.create(
            user=user,
            image=image_file,
            **result,
        )

        return Response(
            {**result, "scan_id": scan.id},
            status=status.HTTP_200_OK
        )
