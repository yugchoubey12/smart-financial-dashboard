import API from '../config/api';

export const getGoals = async () => {
  const res = await API.get('/api/goals');
  return res.data;
};

export const createGoal = async (data) => {
  const res = await API.post('/api/goals', data);
  return res.data;
};

export const updateGoal = async (id, data) => {
  const res = await API.put(`/api/goals/${id}`, data);
  return res.data;
};

export const deleteGoal = async (id) => {
  const res = await API.delete(`/api/goals/${id}`);
  return res.data;
};