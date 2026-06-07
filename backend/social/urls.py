from django.urls import path
from .views import FeedView, CreatePostView, PostDetailView, LikeToggleView, MyGalleryView

urlpatterns = [
    path("feed/", FeedView.as_view(), name="social-feed"),
    path("posts/", CreatePostView.as_view(), name="create-post"),
    path("posts/<int:pk>/", PostDetailView.as_view(), name="post-detail"),
    path("posts/<int:pk>/like/", LikeToggleView.as_view(), name="like-toggle"),
    path("my-gallery/", MyGalleryView.as_view(), name="my-gallery"),
]
