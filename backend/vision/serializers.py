from rest_framework import serializers
from .models import VisionScan


class VisionScanSerializer(serializers.ModelSerializer):
    class Meta:
        model = VisionScan
        fields = [
            "id", "image", "prediction", "confidence",
            "coat_density", "ocular_clarity", "symmetry",
            "body_condition", "wellness_tips", "created_at"
        ]
