import API from '../config/api';

export const registerUser = async (email, name, password) => {
  const res = await API.post('/api/auth/register', { email, name, password });
  return res.data;
};

export const loginUser = async (email, password) => {
  const res = await API.post('/api/auth/login', { email, password });
  return res.data;
};

export const azureLogin = async (accessToken) => {
  const res = await API.post('/api/auth/azure-login', { access_token: accessToken });
  return res.data;
};

export const getMe = async () => {
  const res = await API.get('/api/auth/me');
  return res.data;
};