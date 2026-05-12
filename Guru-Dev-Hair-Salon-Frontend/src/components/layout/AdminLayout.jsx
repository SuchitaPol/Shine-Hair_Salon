import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router';
import { LayoutDashboard, Calendar, Scissors, Users, Settings, Megaphone, LogOut, Menu, X, BarChart3, History } from 'lucide-react';
import { useSalonStore } from '../../store';
import '../../styles/layouts/AdminLayout.css';

export const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useSalonStore();
  const [sidebarOpen, setSidebarOpen] = React.useState(true);

  const handleLogout = () => {
    // Clear the session storage manually to end the session
    sessionStorage.removeItem('adminUser');
    // Hard redirect to the landing page
    window.location.href = '/';
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'Reports', path: '/admin/reports', icon: <BarChart3 size={20} /> },
    { name: 'Appointments', path: '/admin/appointments', icon: <Calendar size={20} /> },
    { name: 'Customer History', path: '/admin/customers', icon: <History size={20} /> },
    { name: 'Services', path: '/admin/services', icon: <Scissors size={20} /> },
    { name: 'Employees', path: '/admin/employees', icon: <Users size={20} /> },
    { name: 'Schedules', path: '/admin/schedules', icon: <Settings size={20} /> },
    { name: 'Advertisements', path: '/admin/ads', icon: <Megaphone size={20} /> },
  ];

  return (
    <div className="admin-layout-wrapper">
      {/* Sidebar */}
      <aside 
        className={`admin-sidebar ${
          sidebarOpen ? 'open' : ''
        }`}
      >
        <div className="admin-sidebar-header">
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
            <div className="admin-logo-container">
              <img src="/logoFree.png" alt="GURUDEV Logo" className="admin-logo-img" />
            </div>
            <span className="h5 fw-bold admin-brand-name mb-0 text-white">
              Admin <span className="admin-accent-text">Portal</span>
            </span>
          </Link>
          <button 
            className="admin-sidebar-close d-md-none"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={24} />
          </button>
        </div>
        
        <nav className="flex-grow-1 px-2">
          <div className="d-grid gap-1">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className={`admin-nav-item ${
                  location.pathname === item.path ? 'active' : ''
                }`}
              >
                {item.icon}<span>{item.name}</span>
              </Link>
            ))}
          </div>
        </nav>

        <div className="admin-sidebar-footer">
          <button onClick={handleLogout} className="admin-nav-item admin-logout-btn w-100 border-0 bg-transparent text-start">
            <LogOut size={20} /><span>Back to Website</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="admin-main-container">
        <header className="admin-header">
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

            <span className="small fw-medium text-secondary d-none d-sm-block">{user?.email || 'Admin User'}</span>
          </div>
        </header>

        <main className="admin-content">
          <div className="container-fluid">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && typeof window !== 'undefined' && window.innerWidth < 768 && (
        <div 
          className="admin-mobile-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};
