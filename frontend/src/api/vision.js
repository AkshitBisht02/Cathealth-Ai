import apiClient from './client';
export const visionApi = {
  analyze: (formData) => apiClient.post('/vision/analyze/', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};
