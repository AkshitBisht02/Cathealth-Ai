"""
CatSpace social models.
GalleryPost → Like → Comment form a lightweight social graph.
Indexed for feed queries (ordering by latest) and user gallery lookups.
"""
from django.db import models
from django.conf import settings


class GalleryPost(models.Model):
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="gallery_posts",
    )
    image = models.ImageField(upload_to="gallery/")
    caption = models.CharField(max_length=500, blank=True)
    tags = models.JSONField(default=list)         # e.g. ["floofy", "indoor"]
    like_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["-created_at"]),
            models.Index(fields=["author", "-created_at"]),
        ]

    def __str__(self):
        return f"Post #{self.pk} by {self.author.username}"


class Like(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="likes",
    )
    post = models.ForeignKey(
        GalleryPost,
        on_delete=models.CASCADE,
        related_name="likes",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "post")   # one like per user per post
        indexes = [models.Index(fields=["post"])]


class Comment(models.Model):
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="comments",
    )
    post = models.ForeignKey(
        GalleryPost,
        on_delete=models.CASCADE,
        related_name="comments",
    )
    body = models.CharField(max_length=500)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
        indexes = [models.Index(fields=["post"])]

    def __str__(self):
        return f"Comment by {self.author.username} on Post #{self.post_id}"
