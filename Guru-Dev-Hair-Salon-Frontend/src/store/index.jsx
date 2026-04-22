import React, { createContext, useContext, useState, useEffect } from 'react';

const defaultServices = [];


const defaultAds = [
  { id: '1', title: 'Summer Special', description: 'Get 20% off on all hair coloring services this month!', active: true }
];

export const SalonContext = createContext(undefined);

export const SalonProvider = ({ children }) => {
  const [services, setServices] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [appointments, setAppointments] = useState([]);


  const [ads, setAds] = useState(() => {
    const saved = localStorage.getItem('salon_ads');
    return saved ? JSON.parse(saved) : defaultAds;
  });





  useEffect(() => {
    localStorage.setItem('salon_ads', JSON.stringify(ads));
  }, [ads]);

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

  const addAd = (a) => setAds([...ads, a]);
  const deleteAd = (id) => setAds(ads.filter(ad => ad.id !== id));

  return (
    <SalonContext.Provider value={{
      services, employees, appointments, ads,
      setServices, setEmployees, setAppointments,
      addService, updateService, deleteService,
      bookAppointment, updateAppointmentStatus, cancelAppointment,
      addAd, deleteAd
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
