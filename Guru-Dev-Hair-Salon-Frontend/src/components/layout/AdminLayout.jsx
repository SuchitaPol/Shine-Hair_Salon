import React from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, Link, useLocation, useNavigate } from 'react-router';
import { LayoutDashboard, Calendar, Scissors, Users, Settings, Megaphone, LogOut, Menu, X, BarChart3, History } from 'lucide-react';
import { useSalonStore } from '../../store';
import '../../styles/layouts/AdminLayout.css';
import LanguageSelector from '../common/LanguageSelector';

export const AdminLayout = () => {
  const { t } = useTranslation();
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
    { name: t('admin.layout.dashboard'), path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: t('admin.layout.reports'), path: '/admin/reports', icon: <BarChart3 size={20} /> },
    { name: t('admin.layout.appointments'), path: '/admin/appointments', icon: <Calendar size={20} /> },
    { name: t('admin.layout.customerHistory'), path: '/admin/customers', icon: <History size={20} /> },
    { name: t('admin.layout.services'), path: '/admin/services', icon: <Scissors size={20} /> },
    { name: t('admin.layout.employees'), path: '/admin/employees', icon: <Users size={20} /> },
    { name: t('admin.layout.schedules'), path: '/admin/schedules', icon: <Settings size={20} /> },
    { name: t('admin.layout.advertisements'), path: '/admin/ads', icon: <Megaphone size={20} /> },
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
              <span className="admin-accent-text">{t('admin.layout.admin')}</span> {t('admin.layout.panel')}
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
                key={item.path}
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
            <LogOut size={20} />
            {t('admin.layout.backToWebsite')}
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
              {location.pathname === '/admin' ? t('admin.layout.dashboard') : t(`admin.layout.${location.pathname.split('/').pop().replace('ads', 'advertisements').replace('customers', 'customerHistory')}`) || location.pathname.split('/').pop()}
            </h1>
          </div>
          <div className="d-flex align-items-center gap-3">
            <div className="admin-lang-wrapper d-none d-sm-block">
              <LanguageSelector />
            </div>
            <div className="d-flex align-items-center gap-2">
              <div className="admin-profile-avatar">
                {user?.email?.charAt(0).toUpperCase() || 'A'}
              </div>
              <span className="small fw-medium text-secondary d-none d-sm-block">{user?.email || t('admin.layout.adminUser')}</span>
            </div>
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