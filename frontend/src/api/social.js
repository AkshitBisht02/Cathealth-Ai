import apiClient from './client';
export const socialApi = {
  getFeed: (page = 1) => apiClient.get(`/social/feed/?page=${page}`),
  createPost: (fd) => apiClient.post('/social/posts/', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deletePost: (id) => apiClient.delete(`/social/posts/${id}/`),
  updatePost: (id, d) => apiClient.patch(`/social/posts/${id}/`, d),
  toggleLike: (id) => apiClient.post(`/social/posts/${id}/like/`),
  getMyGallery: () => apiClient.get('/social/my-gallery/'),
};
