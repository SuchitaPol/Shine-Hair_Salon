import apiClient from './axiosConfig';

export const getAllServices = async () => {
  const response = await apiClient.get('/services');
  return response.data;
};

export const getServiceById = async (id) => {
  const response = await apiClient.get(`/services/${id}`);
  return response.data;
};

export const createService = async (serviceData) => {
  const response = await apiClient.post('/services', serviceData);
  return response.data;
};

export const updateServiceApi = async (id, serviceData) => {
  const response = await apiClient.put(`/services/${id}`, serviceData);
  return response.data;
};

export const deleteServiceApi = async (id) => {
  await apiClient.delete(`/services/${id}`);
};
