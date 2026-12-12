import apiClient from './axiosConfig';

// Fetch available slots for customer booking
export const getAvailableSlots = async (branch, date) => {
  const response = await apiClient.get(`/schedules/slots?branch=${branch}&date=${date}`);
  return response.data;
};

export const getPublicRegularHours = async () => {
  const response = await apiClient.get('/schedules/public/regular');
  return response.data;
};

// ─── Weekly Schedule (Admin) ──────────────────────────────────────

export const getAllRegularSchedules = async () => {
  const response = await apiClient.get('/schedules/regular');
  return response.data;
};

export const getRegularSchedulesByBranch = async (branch) => {
  const response = await apiClient.get(`/schedules/regular/${branch}`);
  return response.data;
};

export const updateRegularScheduleForBranch = async (branch, shifts) => {
  const response = await apiClient.put(`/schedules/regular/${branch}`, shifts);
  return response.data;
};

// ─── Date Overrides (Admin) ───────────────────────────────────────

export const getOverrides = async (fromDate) => {
  const query = fromDate ? `?fromDate=${fromDate}` : '';
  const response = await apiClient.get(`/schedules/overrides${query}`);
  return response.data;
};

export const createOverride = async (overrideData) => {
  const response = await apiClient.post('/schedules', overrideData);
  return response.data;
};

export const updateOverride = async (id, overrideData) => {
  const response = await apiClient.put(`/schedules/${id}`, overrideData);
  return response.data;
};

export const deleteOverride = async (id) => {
  const response = await apiClient.delete(`/schedules/${id}`);
  return response.data;
};
