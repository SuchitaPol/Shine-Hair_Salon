import React from 'react';
import { Outlet, Link, useLocation } from 'react-router';
import { LayoutDashboard, Calendar, Scissors, Users, Settings, Megaphone, LogOut, Menu } from 'lucide-react';
import '../../styles/layouts/AdminLayout.css';

export const AdminLayout = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = React.useState(true);

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'Appointments', path: '/admin/appointments', icon: <Calendar size={20} /> },
    { name: 'Services', path: '/admin/services', icon: <Scissors size={20} /> },
    { name: 'Employees', path: '/admin/employees', icon: <Users size={20} /> },
    { name: 'Schedules', path: '/admin/schedules', icon: <Settings size={20} /> },
    { name: 'Advertisements', path: '/admin/ads', icon: <Megaphone size={20} /> },
  ];

  return (
    <div className="min-vh-100 bg-light d-flex overflow-hidden">
      {/* Sidebar */}
      <aside 
        className={`bg-dark text-white-50 d-flex flex-column admin-layout-sidebar ${
          sidebarOpen ? 'translate-x-0 open' : 'z-3'
        } d-md-flex position-md-relative`}
      >
        <div className="d-flex align-items-center px-4 border-bottom border-secondary admin-sidebar-header">
          <span className="h5 fw-bold text-white d-flex align-items-center gap-2 mb-0">
            <span style={{ color: '#f59e0b' }}>Admin</span> Panel
          </span>
        </div>
        
        <nav className="flex-grow-1 py-4 px-2 overflow-auto">
          <div className="d-grid gap-1">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className={`d-flex align-items-center gap-3 px-3 py-2 rounded text-decoration-none small fw-medium transition admin-nav-item ${
                  location.pathname === item.path ? 'active' : ''
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            ))}
          </div>
        </nav>

        <div className="p-4 border-top border-secondary">
          <Link to="/" className="d-flex align-items-center gap-3 px-3 py-2 rounded text-decoration-none small fw-medium text-white-50 transition admin-nav-item">
            <LogOut size={20} />
            Back to Website
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-grow-1 d-flex flex-column min-width-0">
        <header className="bg-white border-bottom d-flex align-items-center justify-content-between px-4 sticky-top z-1 admin-header">
          <div className="d-flex align-items-center gap-3">
            <button 
              className="d-md-none btn btn-link text-secondary p-0"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={24} />
            </button>
            <h1 className="h5 fw-semibold text-dark mb-0 text-capitalize">
              {location.pathname === '/admin' ? 'Dashboard' : location.pathname.split('/').pop()}
            </h1>
          </div>
          <div className="d-flex align-items-center gap-2">
            <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold small admin-profile-avatar">
              A
            </div>
            <span className="small fw-medium text-secondary d-none d-sm-block">Admin User</span>
          </div>
        </header>

        <main className="flex-grow-1 p-4 overflow-auto">
          <div className="container-fluid admin-content-container">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && typeof window !== 'undefined' && window.innerWidth < 768 && (
        <div 
          className="position-fixed top-0 start-0 w-100 h-100 bg-black bg-opacity-50 d-md-none mobile-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};
