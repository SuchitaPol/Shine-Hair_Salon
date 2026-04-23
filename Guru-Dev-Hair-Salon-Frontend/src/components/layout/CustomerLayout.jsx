import React from 'react';
import { Outlet, Link, useLocation } from 'react-router';
import { Scissors, Menu, X, Calendar as CalendarIcon } from 'lucide-react';
import '../../styles/layouts/CustomerLayout.css';

export const CustomerLayout = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const location = useLocation();

  const links = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Services', path: '/services' },
    { name: 'Contact', path: '/contact' },
    { name: 'My Bookings', path: '/my-bookings' },
  ];

  return (
    <div className="min-vh-100 d-flex flex-column bg-light text-dark font-sans">
      <header className="bg-white shadow-sm sticky-top customer-layout-header">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center customer-nav-container">
            <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
              <div className="d-flex align-items-center justify-content-center rounded text-white customer-logo-icon">
                <Scissors size={24} />
              </div>
              <span className="h4 fw-bold text-dark mb-0">Luxe <span className="customer-brand-luxe">Salon</span></span>
            </Link>

            {/* Desktop Nav */}
            <nav className="d-none d-md-flex align-items-center gap-4">
              {links.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`text-decoration-none small fw-medium transition customer-nav-link ${
                    location.pathname === link.path ? 'active' : 'text-secondary hover-warning'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/booking"
                className="btn btn-warning rounded-pill px-4 py-2 fw-medium d-flex align-items-center gap-2 shadow-sm text-white btn-customer-primary"
              >
                <CalendarIcon size={18} />
                Book Appointment
              </Link>
            </nav>

            {/* Mobile menu button */}
            <div className="d-md-none d-flex align-items-center">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="btn btn-link text-secondary p-0 shadow-none"
              >
                {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="d-md-none bg-white border-top p-4 shadow-lg">
            <div className="d-grid gap-2">
              {links.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`px-3 py-3 rounded text-decoration-none fw-medium transition customer-nav-link ${
                    location.pathname === link.path ? 'customer-nav-mobile-active' : 'text-secondary hover-light'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/booking"
                onClick={() => setIsMenuOpen(false)}
                className="btn btn-warning mt-3 py-3 rounded fw-medium text-white btn-customer-primary"
              >
                Book Appointment
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-grow-1 d-flex flex-column">
        <Outlet />
      </main>

      <footer className="bg-dark text-white-50 py-5">
        <div className="container">
          <div className="row g-4 mb-5">
            <div className="col-lg-4">
              <div className="d-flex align-items-center gap-2 mb-4">
                <Scissors size={24} className="footer-brand-icon" />
                <span className="h5 fw-bold text-white mb-0">Luxe Salon</span>
              </div>
              <p className="small mb-0" style={{ maxWidth: '320px' }}>
                Premium hair care and styling services for both men and women. Experience the best in grooming with our expert stylists.
              </p>
            </div>
            <div className="col-lg-2 offset-lg-2">
              <h3 className="h6 text-white fw-bold mb-4 text-uppercase">Quick Links</h3>
              <ul className="list-unstyled small mb-0 d-grid gap-2">
                <li><Link to="/about" className="text-decoration-none text-white-50 transition hover-white">About Us</Link></li>
                <li><Link to="/services" className="text-decoration-none text-white-50 transition hover-white">Our Services</Link></li>
                <li><Link to="/booking" className="text-decoration-none text-white-50 transition hover-white">Book Online</Link></li>
                <li><Link to="/admin" className="text-decoration-none text-warning transition">Admin Login</Link></li>
              </ul>
            </div>
            <div className="col-lg-4">
              <h3 className="h6 text-white fw-bold mb-4 text-uppercase">Working Hours</h3>
              <div className="d-grid gap-3 small">
                <div>
                  <strong className="d-block text-light text-uppercase">Men's Salon:</strong>
                  <p className="mb-0">9:00 AM – 12:00 PM</p>
                  <p className="mb-0">5:00 PM – 8:00 PM</p>
                </div>
                <div>
                  <strong className="d-block text-light text-uppercase">Women's Salon:</strong>
                  <p className="mb-0">1:00 PM – 4:00 PM</p>
                </div>
              </div>
            </div>
          </div>
          <div className="pt-4 border-top border-secondary text-center">
            <p className="small mb-0">&copy; {new Date().getFullYear()} Luxe Salon. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
