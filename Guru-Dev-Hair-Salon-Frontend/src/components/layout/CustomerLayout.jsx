import React from 'react';
import { Outlet, Link, useLocation } from 'react-router';
import { Scissors, Menu, X, Calendar as CalendarIcon, Instagram, Facebook, Twitter, MapPin, Phone, Mail } from 'lucide-react';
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
    <div className="customer-layout-wrapper">
      <header className="customer-header">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center customer-nav-container">
            <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
              <div className="customer-logo-icon">
                <Scissors size={24} />
              </div>
              <span className="h4 fw-bold customer-brand-name mb-0">Luxe <span className="customer-brand-luxe">Salon</span></span>
            </Link>

            {/* Desktop Nav */}
            <nav className="d-none d-md-flex align-items-center gap-4">
              {links.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`text-decoration-none customer-nav-link ${
                    location.pathname === link.path ? 'active' : ''
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/booking"
                className="btn customer-btn-primary"
              >
                <CalendarIcon size={18} />
                Book Appointment
              </Link>
            </nav>

            {/* Mobile menu button */}
            <div className="d-md-none d-flex align-items-center">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="btn btn-link customer-mobile-toggle p-0 shadow-none"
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
                  key={link.name}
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
                className="btn customer-btn-primary mt-3"
              >
                Book Appointment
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
          <div className="row g-5 mb-5">
            <div className="col-lg-4">
              <div className="footer-brand mb-4">
                <div className="d-flex align-items-center gap-2 mb-3">
                  <div className="footer-logo-icon">
                    <Scissors size={20} />
                  </div>
                  <span className="h4 fw-bold customer-brand-name mb-0">Luxe <span className="customer-accent-text">Salon</span></span>
                </div>
                <p className="footer-about-text">
                  Redefining the art of grooming since 2008. We provide a sanctuary of style where precision meets passion for both men and women.
                </p>
                <div className="footer-social-group">
                  <a href="#" className="footer-social-link"><Instagram size={18} /></a>
                  <a href="#" className="footer-social-link"><Facebook size={18} /></a>
                  <a href="#" className="footer-social-link"><Twitter size={18} /></a>
                </div>
              </div>
            </div>
            
            <div className="col-lg-2 col-md-4">
              <h3 className="footer-heading">Navigation</h3>
              <ul className="footer-links">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/about">Our Story</Link></li>
                <li><Link to="/services">The Collection</Link></li>
                <li><Link to="/booking">Book Now</Link></li>
              </ul>
            </div>

            <div className="col-lg-3 col-md-4">
              <h3 className="footer-heading">Working Hours</h3>
              <div className="footer-hours-grid">
                <div className="hour-item">
                  <span className="hour-label">Men's Salon</span>
                  <span className="hour-value">9 AM - 12 PM • 5 PM - 8 PM</span>
                </div>
                <div className="hour-item">
                  <span className="hour-label">Women's Salon</span>
                  <span className="hour-value">1 PM - 4 PM</span>
                </div>
              </div>
            </div>

            <div className="col-lg-3 col-md-4">
              <h3 className="footer-heading">Contact Us</h3>
              <ul className="footer-contact-info">
                <li>
                  <MapPin size={16} className="customer-accent-text" />
                  <span>123 Style Avenue, Fashion District</span>
                </li>
                <li>
                  <Phone size={16} className="customer-accent-text" />
                  <span>+91 98765 43210</span>
                </li>
                <li>
                  <Mail size={16} className="customer-accent-text" />
                  <span>hello@luxesalon.com</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="footer-bottom">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
              <p className="footer-copy mb-0">&copy; {new Date().getFullYear()} Luxe Salon. All rights reserved.</p>
              <div className="footer-legal-links">
                <a href="#">Privacy Policy</a>
                <a href="#">Terms of Service</a>
                <Link to="/admin" className="customer-accent-text text-decoration-none">Admin Portal</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
