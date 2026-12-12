import apiClient from './axiosConfig';

export const getAllEmployees = async (serviceIds = []) => {
  const params = serviceIds.length > 0 ? { serviceIds: serviceIds.join(',') } : {};
  const response = await apiClient.get('/employees', { params });
  return response.data;
};

export const getEmployeeById = async (id) => {
  const response = await apiClient.get(`/employees/${id}`);
  return response.data;
};

export const createEmployee = async (employeeData) => {
  const response = await apiClient.post('/employees', employeeData);
  return response.data;
};

export const updateEmployeeApi = async (id, employeeData) => {
  const response = await apiClient.put(`/employees/${id}`, employeeData);
  return response.data;
};

export const deleteEmployeeApi = async (id) => {
  await apiClient.delete(`/employees/${id}`);
};
