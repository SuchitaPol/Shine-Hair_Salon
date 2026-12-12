import React from 'react';
import { createBrowserRouter, Navigate, Outlet, useLocation } from "react-router";
import { CustomerLayout } from "../components/layout/CustomerLayout";
import { AdminLayout } from "../components/layout/AdminLayout";
import { Home } from "../pages/customer/Home";
import { About } from "../pages/customer/About";
import { Services } from "../pages/customer/Services";
import { Booking } from "../pages/customer/Booking";
import { Contact } from "../pages/customer/Contact";
import { MyBookings } from "../pages/customer/MyBookings";
import { AdminDashboard } from "../pages/admin/AdminDashboard";
import { AdminAppointments } from "../pages/admin/AdminAppointments";
import { AdminCustomerHistory } from "../pages/admin/AdminCustomerHistory";
import { AdminServices } from "../pages/admin/AdminServices";
import { AdminEmployees } from "../pages/admin/AdminEmployees";
import { AdminSchedules } from "../pages/admin/AdminSchedules";
import { AdminAdvertisements } from "../pages/admin/AdminAdvertisements";
import { AdminReports } from "../pages/admin/AdminReports";
import { AdminLogin } from "../pages/admin/AdminLogin";
import { SalonProvider, useSalonStore } from "../store";
import { Toaster } from "../components/common/Toaster";
import { getAllServices } from "../api/salonServiceApi";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user } = useSalonStore();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
};

// Component to handle global data fetching
const DataInitializer = ({ children }) => {
  const { setServices, services } = useSalonStore();
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        if (Array.isArray(services) && services.length === 0) {
          const data = await getAllServices();
          if (Array.isArray(data)) {
            setServices(data);
          }
        }
      } catch (error) {
        console.error("Error fetching services:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [setServices, services]);

  return children;
};

// Component to handle scrolling to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// Wrapper to provide Context
const Root = () => (
  <SalonProvider>
    <DataInitializer>
      <ScrollToTop />
      <Outlet />
      <Toaster position="top-right" richColors />
    </DataInitializer>
  </SalonProvider>
);

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      // Admin Routes
      {
        path: "admin/login",
        Component: AdminLogin,
      },
      {
        path: "admin",
        element: (
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        ),
        children: [
          { index: true, Component: AdminDashboard },
          { path: "appointments", Component: AdminAppointments },
          { path: "customers", Component: AdminCustomerHistory },
          { path: "services", Component: AdminServices },
          { path: "employees", Component: AdminEmployees },
          { path: "schedules", Component: AdminSchedules },
          { path: "ads", Component: AdminAdvertisements },
          { path: "reports", Component: AdminReports },
        ],
      },
      // Customer Routes
      {
        path: "",
        Component: CustomerLayout,
        children: [
          { index: true, Component: Home },
          { path: "about", Component: About },
          { path: "services", Component: Services },
          { path: "booking", Component: Booking },
          { path: "contact", Component: Contact },
          { path: "my-bookings", Component: MyBookings },
        ],
      },
      { path: "*", Component: () => <Navigate to="/" replace /> },
    ],
  },
]);
