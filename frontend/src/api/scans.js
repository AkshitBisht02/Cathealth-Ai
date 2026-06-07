import apiClient from './client';
export const scansApi = {
  analyze: (d) => apiClient.post('/scans/analyze/', d),
  getHistory: () => apiClient.get('/scans/history/'),
};
