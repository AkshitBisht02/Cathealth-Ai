from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import GalleryPost, Like, Comment

User = get_user_model()


class AuthorSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "avatar"]


class GalleryPostSerializer(serializers.ModelSerializer):
    author = AuthorSerializer(read_only=True)
    liked_by_me = serializers.SerializerMethodField()
    image = serializers.ImageField(use_url=True)

    class Meta:
        model = GalleryPost
        fields = [
            "id", "author", "image", "caption", "tags",
            "like_count", "liked_by_me", "created_at"
        ]

    def get_liked_by_me(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return obj.likes.filter(user=request.user).exists()
        return False


class GalleryPostCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = GalleryPost
        fields = ["image", "caption", "tags"]
