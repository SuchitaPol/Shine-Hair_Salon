import apiClient from './axiosConfig';

export const loginAdmin = async (email, password) => {
  const response = await apiClient.post('/auth/login', { email, password });
  return response.data;
};
