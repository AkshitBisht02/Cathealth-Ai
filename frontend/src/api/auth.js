import apiClient from './client';
export const authApi = {
  register: (d) => apiClient.post('/auth/register/', d),
  login: (d) => apiClient.post('/auth/login/', d),
  getProfile: () => apiClient.get('/auth/profile/'),
  updateProfile: (d) => apiClient.patch('/auth/profile/', d),
};
