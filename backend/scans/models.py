"""
VitalScan models — stores each health assessment submitted by a user.
Indexed on user and created_at for fast historical queries.
"""
from django.db import models
from django.conf import settings


class ScanLog(models.Model):
    """Records one VitalScan assessment run."""

    HEALTH_STATUS_CHOICES = [
        ("excellent", "Excellent"),
        ("good", "Good"),
        ("monitor", "Monitor"),
        ("critical", "Critical"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="scans",
        null=True,
        blank=True,
    )
    # Input vitals
    age_months = models.PositiveSmallIntegerField()
    weight_kg = models.FloatField()
    temperature_c = models.FloatField()

    # Computed results
    health_score = models.PositiveSmallIntegerField()
    health_status = models.CharField(max_length=20, choices=HEALTH_STATUS_CHOICES)
    rer_calories = models.FloatField()
    protein_requirement = models.FloatField()
    meal_recommendations = models.JSONField(default=list)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "-created_at"]),
        ]

    def __str__(self):
        return f"Scan #{self.pk} — {self.health_status} ({self.health_score})"
