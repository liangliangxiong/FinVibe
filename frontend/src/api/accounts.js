import request from '@/utils/request';

export const getAccountsApi = () => request.get('/api/accounts');

export const createAccountApi = (payload) => request.post('/api/accounts', payload);

export const updateAccountApi = (id, payload) => request.put(`/api/accounts/${id}`, payload);

export const deleteAccountApi = (id) => request.delete(`/api/accounts/${id}`);
