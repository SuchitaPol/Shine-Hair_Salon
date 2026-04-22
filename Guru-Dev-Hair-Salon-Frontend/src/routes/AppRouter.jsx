import React from 'react';
import { createBrowserRouter, Navigate, Outlet } from "react-router";
import { CustomerLayout } from "../components/layout/CustomerLayout";
import { AdminLayout } from "../components/layout/AdminLayout";
import { Home } from "../pages/customer/Home";
import { About } from "../pages/customer/About";
import { Services } from "../pages/customer/Services";
import { Booking } from "../pages/customer/Booking";
import { Contact } from "../pages/customer/Contact";
import { AdminDashboard } from "../pages/admin/AdminDashboard";
import { AdminAppointments } from "../pages/admin/AdminAppointments";
import { AdminServices } from "../pages/admin/AdminServices";
import { AdminEmployees } from "../pages/admin/AdminEmployees";
import { AdminSchedules } from "../pages/admin/AdminSchedules";
import { AdminAds } from "../pages/admin/AdminAdvertisements";
import { SalonProvider } from "../store";
import { Toaster } from "../components/common/Toaster";

// Wrapper to provide Context
const Root = () => (
  <SalonProvider>
    <Outlet />
    <Toaster position="top-right" richColors />
  </SalonProvider>
);

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      {
        path: "/",
        Component: CustomerLayout,
        children: [
          { index: true, Component: Home },
          { path: "about", Component: About },
          { path: "services", Component: Services },
          { path: "booking", Component: Booking },
          { path: "contact", Component: Contact },
        ],
      },
      {
        path: "/admin",
        Component: AdminLayout,
        children: [
          { index: true, Component: AdminDashboard },
          { path: "appointments", Component: AdminAppointments },
          { path: "services", Component: AdminServices },
          { path: "employees", Component: AdminEmployees },
          { path: "schedules", Component: AdminSchedules },
          { path: "ads", Component: AdminAds },
        ],
      },
      { path: "*", Component: () => <Navigate to="/" replace /> },
    ],
  },
]);
