import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getAllAdvertisements, createAdvertisement, updateAdvertisement, deleteAdvertisementApi } from '../api/advertisementApi';
import { getAllRegularSchedules, getPublicRegularHours } from '../api/scheduleApi';

const defaultServices = [];

export const SalonContext = createContext(undefined);

export const SalonProvider = ({ children }) => {
  const [services, setServices] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [ads, setAds] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [regularHours, setRegularHours] = useState(null);
  const [user, setUser] = useState(() => {
    try {
      const savedUser = sessionStorage.getItem('adminUser');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
      console.error("Failed to parse user from session storage:", error);
      return null;
    }
  });

  const login = (userData) => {
    setUser(userData);
    sessionStorage.setItem('adminUser', JSON.stringify(userData));
    if (userData.token) {
      localStorage.setItem('token', userData.token);
    }
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('adminUser');
    localStorage.removeItem('token');
  };

  const addService = (s) => setServices([...services, s]);
  const updateService = (id, s) => 
    setServices(services.map(srv => srv.id === id ? { ...srv, ...s } : srv));
  const deleteService = (id) => setServices(services.filter(s => s.id !== id));

  const bookAppointment = (a) => setAppointments([...appointments, a]);
  const updateAppointmentStatus = (id, status) => {
    setAppointments(appointments.map(app => app.id === id ? { ...app, status } : app));
  };

  const cancelAppointment = (id) => 
    setAppointments(appointments.map(app => app.id === id ? { ...app, status: 'Cancelled' } : app));

  const fetchAds = useCallback(async () => {
    try {
      const data = await getAllAdvertisements();
      setAds(data);
    } catch (error) {
      console.error("Failed to fetch ads:", error);
    }
  }, []);

  const fetchSchedules = useCallback(async () => {
    try {
      const data = await getAllRegularSchedules();
      setSchedules(data);
    } catch (error) {
      console.error("Failed to fetch schedules:", error);
    }
  }, []);

  const fetchRegularHours = useCallback(async () => {
    try {
      const data = await getPublicRegularHours();
      setRegularHours(data);
    } catch (error) {
      console.error("Failed to fetch regular hours:", error);
    }
  }, []);

  const addAd = useCallback(async (adData) => {
    try {
      const newAd = await createAdvertisement(adData);
      setAds(prevAds => [...prevAds, newAd]);
      return newAd;
    } catch (error) {
      console.error("Failed to add ad:", error);
      throw error;
    }
  }, []);

  const updateAd = useCallback(async (id, adData) => {
    try {
      const updatedAd = await updateAdvertisement(id, adData);
      setAds(prevAds => prevAds.map(ad => ad.id === id ? updatedAd : ad));
      return updatedAd;
    } catch (error) {
      console.error("Failed to update ad:", error);
      throw error;
    }
  }, []);

  const deleteAd = useCallback(async (id) => {
    try {
      await deleteAdvertisementApi(id);
      setAds(prevAds => prevAds.filter(ad => ad.id !== id));
    } catch (error) {
      console.error("Failed to delete ad:", error);
      throw error;
    }
  }, []);

  return (
    <SalonContext.Provider value={{
      services, employees, appointments, ads, schedules, regularHours, user,
      setServices, setEmployees, setAppointments, setAds, setSchedules, setRegularHours,
      addService, updateService, deleteService,
      bookAppointment, updateAppointmentStatus, cancelAppointment,
      addAd, updateAd, deleteAd, fetchAds, fetchSchedules, fetchRegularHours, login, logout
    }}>
      {children}
    </SalonContext.Provider>
  );
};

export const useSalonStore = () => {
  const context = useContext(SalonContext);
  if (!context) throw new Error("useSalonStore must be used within SalonProvider");
  return context;
};
