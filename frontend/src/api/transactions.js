import request from '@/utils/request';

export const getTransactionsApi = (params) => request.get('/api/transactions', { params });

export const createTransactionApi = (payload) => request.post('/api/transactions', payload);

export const deleteTransactionApi = (id) => request.delete(`/api/transactions/${id}`);
