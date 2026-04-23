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

      <footer className="customer-footer">
        <div className="container">
          <div className="row g-5 mb-5">
            <div className="col-lg-4">
              <div className="footer-brand mb-4">
                <div className="d-flex align-items-center gap-2 mb-3">
                  <div className="footer-logo-icon">
                    <Scissors size={20} />
                  </div>
                  <span className="h4 fw-bold text-white mb-0">Luxe <span className="text-gold">Salon</span></span>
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
                  <MapPin size={16} className="text-gold" />
                  <span>123 Style Avenue, Fashion District</span>
                </li>
                <li>
                  <Phone size={16} className="text-gold" />
                  <span>+91 98765 43210</span>
                </li>
                <li>
                  <Mail size={16} className="text-gold" />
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
                <Link to="/admin" className="text-gold text-decoration-none">Admin Portal</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
