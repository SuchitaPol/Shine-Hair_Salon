import apiClient from './axiosConfig';

export const createAppointment = async (appointmentData) => {
  const response = await apiClient.post('/appointments', appointmentData);
  return response.data;
};

export const getAllAppointments = async () => {
  const response = await apiClient.get('/appointments');
  return response.data;
};

export const updateAppointmentStatusApi = async (id, status) => {
  const response = await apiClient.patch(`/appointments/${id}/status?status=${status}`);
  return response.data;
};
