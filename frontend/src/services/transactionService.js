import API from '../config/api';

export const getTransactions = async () => {
  const res = await API.get('/api/transactions');
  return res.data;
};

export const createTransaction = async (data) => {
  const res = await API.post('/api/transactions', data);
  return res.data;
};

export const updateTransaction = async (id, data) => {
  const res = await API.put(`/api/transactions/${id}`, data);
  return res.data;
};

export const deleteTransaction = async (id) => {
  const res = await API.delete(`/api/transactions/${id}`);
  return res.data;
};