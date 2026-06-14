import request from '@/utils/request';

export const getCategoriesApi = () => request.get('/api/categories');

export const createCategoryApi = (payload) => request.post('/api/categories', payload);

export const deleteCategoryApi = (id) => request.delete(`/api/categories/${id}`);
