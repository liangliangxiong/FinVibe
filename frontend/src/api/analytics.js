import request from '@/utils/request';

export const getDashboardAnalyticsApi = (params) => {
  return request.get('/api/analytics/dashboard', { params });
};
