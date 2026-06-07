from rest_framework import serializers
from .models import ScanLog


class ScanInputSerializer(serializers.Serializer):
    age = serializers.IntegerField(min_value=1, max_value=240, help_text="Age in months")
    weight = serializers.FloatField(min_value=0.5, max_value=20.0, help_text="Weight in kg")
    temperature = serializers.FloatField(min_value=35.0, max_value=42.0, help_text="Body temperature in °C")


class ScanLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScanLog
        fields = [
            "id", "age_months", "weight_kg", "temperature_c",
            "health_score", "health_status", "rer_calories",
            "protein_requirement", "meal_recommendations", "created_at"
        ]
