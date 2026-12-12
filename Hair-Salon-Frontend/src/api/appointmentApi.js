import apiClient from './axiosConfig';

export const createAppointment = async (apptData) => {
  const response = await apiClient.post('/appointments', apptData);
  return response.data;
};

export const checkDiscountEligibilityApi = async (phone) => {
  const response = await apiClient.get(`/appointments/check-discount?phone=${phone}`);
  return response.data;
};

export const uploadPaymentProofApi = async (id, file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await apiClient.post(`/appointments/${id}/payment-proof`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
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

export const startAppointmentApi = async (id) => {
  const response = await apiClient.patch(`/appointments/${id}/start`);
  return response.data;
};

export const completeAppointmentApi = async (id, files) => {
  const formData = new FormData();
  if (files && files.length > 0) {
    files.forEach(file => {
      formData.append('files', file);
    });
  }
  const response = await apiClient.patch(`/appointments/${id}/complete`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getAppointmentsByPhone = async (phoneNumber, includeAwaitingPayment = false) => {
  const response = await apiClient.get(`/appointments/phone/${phoneNumber}?includeAwaitingPayment=${includeAwaitingPayment}`);
  return response.data;
};

export const rescheduleAppointmentApi = async (id, rescheduleData) => {
  const response = await apiClient.patch(`/appointments/${id}/reschedule`, rescheduleData);
  return response.data;
};

export const getGalleryPhotosApi = async () => {
  const response = await apiClient.get('/appointments/gallery');
  return response.data;
};
