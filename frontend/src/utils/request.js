import axios from 'axios';
import { ElMessage } from 'element-plus';
import router from '@/router';

// 纯 JavaScript Axios 封装。
// 所有请求统一经过这里，严格遵守后端 JSON 契约：
// { code, message, data }
const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  timeout: 15000,
});

request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

request.interceptors.response.use(
  (response) => {
    const result = response.data;

    if (!result || typeof result.code === 'undefined') {
      ElMessage.error('接口响应格式异常');
      return Promise.reject(new Error('Invalid response format'));
    }

    if (result.code === 200) {
      // 成功时只把业务 data 交给页面/Store，避免业务层到处拆 envelope。
      return result.data;
    }

    if (result.code === 401) {
      localStorage.removeItem('token');
      ElMessage.warning(result.message || '登录状态已失效，请重新登录');

      if (router.currentRoute.value.path !== '/login') {
        router.replace({
          path: '/login',
          query: {
            redirect: router.currentRoute.value.fullPath,
          },
        });
      }

      return Promise.reject(result);
    }

    ElMessage.error(result.message || '请求处理失败');
    return Promise.reject(result);
  },
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message || '网络请求异常';

    if (status === 401) {
      localStorage.removeItem('token');
      ElMessage.warning('登录状态已失效，请重新登录');
      router.replace('/login');
    } else {
      ElMessage.error(message);
    }

    return Promise.reject(error);
  }
);

export default request;
