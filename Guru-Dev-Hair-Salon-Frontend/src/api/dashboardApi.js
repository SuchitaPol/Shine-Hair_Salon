import apiClient from './axiosConfig';

export const fetchDashboardData = async () => {
  const response = await apiClient.get('/admin/dashboard');
  return response.data;
};
