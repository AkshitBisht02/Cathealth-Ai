"""CatSpace social API views."""
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import GalleryPost, Like
from .serializers import GalleryPostSerializer, GalleryPostCreateSerializer


class FeedView(generics.ListAPIView):
    """GET /api/v1/social/feed/ — Paginated community feed."""
    queryset = GalleryPost.objects.select_related("author").prefetch_related("likes")
    serializer_class = GalleryPostSerializer
    permission_classes = [permissions.AllowAny]


class CreatePostView(generics.CreateAPIView):
    """POST /api/v1/social/posts/ — Upload a new gallery post."""
    serializer_class = GalleryPostCreateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class PostDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/v1/social/posts/<id>/"""
    queryset = GalleryPost.objects.all()
    serializer_class = GalleryPostSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_permissions(self):
        if self.request.method in ("PATCH", "DELETE"):
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_destroy(self, instance):
        if instance.author != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You can only delete your own posts.")
        instance.delete()


class LikeToggleView(APIView):
    """POST /api/v1/social/posts/<id>/like/ — Toggle like."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            post = GalleryPost.objects.get(pk=pk)
        except GalleryPost.DoesNotExist:
            return Response({"error": "Post not found."}, status=status.HTTP_404_NOT_FOUND)

        like, created = Like.objects.get_or_create(user=request.user, post=post)
        if not created:
            like.delete()
            post.like_count = max(0, post.like_count - 1)
            post.save(update_fields=["like_count"])
            return Response({"liked": False, "like_count": post.like_count})

        post.like_count += 1
        post.save(update_fields=["like_count"])
        return Response({"liked": True, "like_count": post.like_count})


class MyGalleryView(generics.ListAPIView):
    """GET /api/v1/social/my-gallery/ — Authenticated user's own posts."""
    serializer_class = GalleryPostSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return GalleryPost.objects.filter(author=self.request.user)
