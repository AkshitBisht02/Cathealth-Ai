"""VisionCheck model — stores each image-based health analysis result."""
from django.db import models
from django.conf import settings


class VisionScan(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="vision_scans",
        null=True,
        blank=True,
    )
    image = models.ImageField(upload_to="vision_scans/")
    prediction = models.CharField(max_length=20)          # "Healthy" | "Needs Attention"
    confidence = models.PositiveSmallIntegerField()
    coat_density = models.PositiveSmallIntegerField()
    ocular_clarity = models.PositiveSmallIntegerField()
    symmetry = models.PositiveSmallIntegerField()
    body_condition = models.PositiveSmallIntegerField()
    wellness_tips = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["user", "-created_at"])]

    def __str__(self):
        return f"VisionScan #{self.pk} — {self.prediction} ({self.confidence}%)"
