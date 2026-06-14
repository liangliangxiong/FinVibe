import request from '@/utils/request';

// 认证 API 层：页面和 Pinia Store 不直接触碰 axios。
export const registerApi = (payload) => {
  return request.post('/api/auth/register', payload);
};

export const loginApi = (payload) => {
  return request.post('/api/auth/login', payload);
};

export const getProfileApi = () => {
  return request.get('/api/auth/profile');
};
