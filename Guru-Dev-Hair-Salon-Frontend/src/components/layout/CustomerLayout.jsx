import React from 'react';
import { Outlet, Link, useLocation } from 'react-router';
import { Scissors, Menu, X, Calendar as CalendarIcon, Instagram, MapPin, Phone } from 'lucide-react';
import '../../styles/layouts/CustomerLayout.css';
import { useSalonStore } from '../../store';
import { useTranslation } from 'react-i18next';
import LanguageSelector from '../common/LanguageSelector';

export const CustomerLayout = () => {
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const location = useLocation();
  const { schedules, fetchSchedules, regularHours, fetchRegularHours } = useSalonStore();

  const links = [
    { name: t('common.home'), path: '/' },
    { name: t('common.about'), path: '/about' },
    { name: t('common.services'), path: '/services' },
    { name: t('common.contact'), path: '/contact' },
    { name: t('common.myBookings'), path: '/my-bookings' },
  ];

  React.useEffect(() => {
    if (schedules.length === 0) {
      fetchSchedules();
    }
    if (!regularHours) {
      fetchRegularHours();
    }
  }, [schedules.length, regularHours, fetchSchedules, fetchRegularHours]);

  const formatTime = (timeString) => {
    if (!timeString) return '';
    // Format: HH:mm:ss
    const [hours, minutes] = timeString.split(':');
    let h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h.toString().padStart(2, '0')}:${minutes} ${ampm}`;
  };

  const getBranchHours = (branchName) => {
    if (!regularHours || !regularHours[branchName]) return [];
    return regularHours[branchName];
  };

  return (
    <div className="customer-layout-wrapper">
      <header className="customer-header">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center customer-nav-container">
            <Link to="/" className="d-flex align-items-center gap-3 text-decoration-none">
              <div className="customer-logo-container">
                <img src="/logoFree.png" alt="GURUDEV Logo" className="customer-logo-img" />
              </div>
              <span className="h3 fw-bold customer-brand-name mb-0">GURU<span className="customer-brand-luxe">DEV</span></span>
            </Link>

            {/* Desktop Nav */}
            <nav className="d-none d-md-flex align-items-center gap-4">
              {links.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-decoration-none customer-nav-link ${
                    location.pathname === link.path ? 'active' : ''
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <LanguageSelector />
              <Link
                to="/booking"
                className="btn customer-btn-primary"
              >
                <CalendarIcon size={18} />
                {t('common.bookNow')}
              </Link>
            </nav>

            {/* Mobile menu button */}
            <div className="d-md-none d-flex align-items-center gap-3">
              <LanguageSelector />
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="btn btn-link customer-mobile-toggle p-0 shadow-none text-dark"
              >
                {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="customer-mobile-nav">
            <div className="d-grid gap-2">
              {links.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`customer-nav-link-mobile ${
                    location.pathname === link.path ? 'active' : ''
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/booking"
                onClick={() => setIsMenuOpen(false)}
                className="btn customer-btn-primary mt-4 py-3 justify-content-center"
              >
                {t('common.bookNow')}
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="customer-main-content">
        <Outlet />
      </main>

      <footer className="customer-footer">
        <div className="container">
          <div className="row g-5 mb-3">
            <div className="col-lg-4">
              <div className="footer-brand mb-2">
                <div className="d-flex align-items-center gap-3 mb-2">
                  <div className="customer-logo-container footer-logo">
                    <img src="/logoFree.png" alt="GURUDEV Logo" className="customer-logo-img" />
                  </div>
                  <span className="h4 fw-bold customer-brand-name mb-0">GURU<span className="customer-accent-text">DEV</span></span>
                </div>
                <p className="footer-about-text">
                  {t('footer.aboutText')}
                </p>
                <div className="footer-social-group">
                  <a href="https://www.instagram.com/haladkarssalonspa?utm_source=qr&igsh=cmZ6Y2J0NGFwM3Bx" target="_blank" rel="noopener noreferrer" className="footer-social-link" title={t('home.menStudio')}><Instagram size={18} /></a>
                  <a href="https://www.instagram.com/aruna_beauty_parlour_?utm_source=qr&igsh=Nmp6a3MwM25vbXlk" target="_blank" rel="noopener noreferrer" className="footer-social-link" title={t('home.womenStudio')}><Instagram size={18} /></a>
                </div>
              </div>
            </div>
            
            <div className="col-lg-2 col-md-4">
              <h3 className="footer-heading">{t('footer.explore')}</h3>
              <ul className="footer-links">
                <li><Link to="/">{t('common.home')}</Link></li>
                <li><Link to="/about">{t('footer.ourStory')}</Link></li>
                <li><Link to="/services">{t('common.services')}</Link></li>
                <li><Link to="/booking">{t('common.bookNow')}</Link></li>
                <li><Link to="/contact">{t('common.contact')}</Link></li>
              </ul>
            </div>

            <div className="col-lg-3 col-md-4">
              <h3 className="footer-heading">{t('footer.openingHours')}</h3>
              <div className="footer-hours-grid">
                <div className="hour-item">
                  <span className="hour-label">{t('footer.menStudio')}</span>
                  {getBranchHours('Men').length > 0 ? getBranchHours('Men').map((shift, idx) => (
                    <span key={idx} className="hour-value">
                      {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                    </span>
                  )) : (
                    <span className="hour-value text-muted small">{t('admin.schedules.closed')}</span>
                  )}
                </div>
                <div className="hour-item">
                  <span className="hour-label">{t('footer.womenStudio')}</span>
                  {getBranchHours('Women').length > 0 ? getBranchHours('Women').map((shift, idx) => (
                    <span key={idx} className="hour-value">
                      {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                    </span>
                  )) : (
                    <span className="hour-value text-muted small">{t('admin.schedules.closed')}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-3 col-md-4">
              <h3 className="footer-heading">{t('footer.getInTouch')}</h3>
              <ul className="footer-contact-info">
                <li className="align-items-start mb-3">
                  <MapPin size={18} className="customer-accent-text mt-1" />
                  <div>
                    <div className="small fw-bold text-white mb-1">{t('home.menStudio')}</div>
                    <div className="small text-white-50">{t('contact.addressMen')}</div>
                  </div>
                </li>
                <li className="align-items-start mb-3">
                  <MapPin size={18} className="customer-accent-text mt-1" />
                  <div>
                    <div className="small fw-bold text-white mb-1">{t('home.womenStudio')}</div>
                    <div className="small text-white-50">{t('contact.addressWomen')}</div>
                  </div>
                </li>
                <li>
                  <Phone size={18} className="customer-accent-text" />
                  <span className="small text-white-50">+91 98220 24094</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="footer-bottom">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
              <p className="footer-copy mb-0">&copy; {new Date().getFullYear()} GURUDEV. {t('footer.allRightsReserved')}</p>
              <div className="footer-legal-links">
                <a href="#">{t('footer.privacyPolicy')}</a>
                <a href="#">{t('footer.termsOfService')}</a>
                <Link to="/admin" className="text-decoration-none">{t('footer.adminPortal')}</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
