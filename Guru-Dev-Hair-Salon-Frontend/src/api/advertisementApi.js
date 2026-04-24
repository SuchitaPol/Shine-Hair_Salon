import apiClient from './axiosConfig';

export const getAllAdvertisements = async () => {
  const response = await apiClient.get('/advertisements');
  return response.data;
};

export const getActiveAdvertisements = async () => {
  const response = await apiClient.get('/advertisements/active');
  return response.data;
};

export const createAdvertisement = async (adData) => {
  const response = await apiClient.post('/advertisements', adData);
  return response.data;
};

export const updateAdvertisement = async (id, adData) => {
  const response = await apiClient.put(`/advertisements/${id}`, adData);
  return response.data;
};

export const deleteAdvertisementApi = async (id) => {
  await apiClient.delete(`/advertisements/${id}`);
};
