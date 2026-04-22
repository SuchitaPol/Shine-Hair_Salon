import apiClient from './axiosConfig';

export const getAllEmployees = async () => {
  const response = await apiClient.get('/employees');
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
