import React from 'react';
import { MapPin, Phone, Mail, Send, Instagram, Facebook } from 'lucide-react';
import '../../styles/pages/customer/Contact.css';

export const Contact = () => {
  return (
    <div className="contact-page min-vh-100 py-5">
      <div className="container py-5">
        <div className="text-center mb-5">
          <span className="section-tag">Connect</span>
          <h1 className="display-3 fw-bold text-dark mb-4">Get in <span className="text-gold">Touch</span></h1>
          <p className="text-muted mx-auto fs-5" style={{ maxWidth: '600px' }}>
            Whether you have a question about our services or want to share your experience, we're here to listen.
          </p>
        </div>

        <div className="row g-0 bg-white rounded-5 shadow-lg overflow-hidden border mt-5 contact-card-wrapper">
          {/* Contact Info */}
          <div className="col-lg-5 text-white p-4 p-md-5 d-flex flex-column justify-content-between contact-info-panel">
            <div className="contact-panel-bg"></div>
            
            <div className="position-relative z-index-2 d-grid gap-5">
              <div>
                <h3 className="h3 fw-bold mb-4">Contact Information</h3>
                <p className="opacity-75 fw-medium">Reach out through any of these channels or visit us at our locations.</p>
              </div>

              <div className="d-grid gap-4">
                <div className="d-flex align-items-center gap-4 contact-info-item">
                  <div className="icon-box-small rounded-4">
                    <MapPin size={22} />
                  </div>
                  <div>
                    <h4 className="h6 fw-bold mb-1 opacity-50 text-uppercase tracking-wider">Our Location</h4>
                    <p className="mb-0 fw-semibold">123 Styling Street, Metro City</p>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-4 contact-info-item">
                  <div className="icon-box-small rounded-4">
                    <Phone size={22} />
                  </div>
                  <div>
                    <h4 className="h6 fw-bold mb-1 opacity-50 text-uppercase tracking-wider">Phone Number</h4>
                    <p className="mb-0 fw-semibold">+91 98765 43210</p>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-4 contact-info-item">
                  <div className="icon-box-small rounded-4">
                    <Mail size={22} />
                  </div>
                  <div>
                    <h4 className="h6 fw-bold mb-1 opacity-50 text-uppercase tracking-wider">Email Address</h4>
                    <p className="mb-0 fw-semibold">hello@luxesalon.com</p>
                  </div>
                </div>
              </div>

              <div className="d-flex gap-3 mt-2">
                <a href="#" className="footer-social-link"><Instagram size={18} /></a>
                <a href="#" className="footer-social-link"><Facebook size={18} /></a>
              </div>
            </div>
            
            <div className="position-relative z-index-2 mt-5 pt-5 border-top border-white border-opacity-10">
              <h4 className="h6 fw-bold mb-4 text-uppercase tracking-widest opacity-50">Branch Schedules</h4>
              <div className="d-grid gap-3">
                <div className="schedule-item">
                  <span className="d-block mb-2 small text-uppercase tracking-wider schedule-label">Man Saloon</span>
                  <div className="d-flex flex-column gap-1 opacity-90 small">
                    <div className="d-flex justify-content-between">
                      <span>Morning:</span>
                      <span className="fw-bold">9:00 AM – 12:00 PM</span>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span>Evening:</span>
                      <span className="fw-bold">5:00 PM – 8:00 PM</span>
                    </div>
                  </div>
                </div>
                
                <div className="schedule-item">
                  <span className="d-block mb-2 small text-uppercase tracking-wider schedule-label">Women Saloon</span>
                  <div className="d-flex flex-column gap-1 opacity-90 small">
                    <div className="d-flex justify-content-between">
                      <span>Afternoon:</span>
                      <span className="fw-bold">1:00 PM – 4:00 PM</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="col-lg-7 p-4 p-md-5 contact-form-side">
            <span className="contact-subtitle d-block mb-2 text-uppercase small tracking-widest">Message Us</span>
            <h3 className="h3 fw-bold text-dark mb-2">Send us a Message</h3>
            <p className="text-muted mb-5">We'll get back to you within 24 hours.</p>
            
            <form className="d-grid gap-4" onSubmit={(e) => { e.preventDefault(); alert('Thank you! Your message has been sent.'); }}>
              <div className="row g-4">
                <div className="col-sm-6">
                  <label className="form-label-brand">First Name</label>
                  <input type="text" className="form-control form-control-lg rounded-4 p-3 shadow-none form-control-custom" placeholder="Enter first name" required />
                </div>
                <div className="col-sm-6">
                  <label className="form-label-brand">Last Name</label>
                  <input type="text" className="form-control form-control-lg rounded-4 p-3 shadow-none form-control-custom" placeholder="Enter last name" required />
                </div>
              </div>
              
              <div>
                <label className="form-label-brand">Email Address</label>
                <input type="email" className="form-control form-control-lg rounded-4 p-3 shadow-none form-control-custom" placeholder="name@example.com" required />
              </div>
              
              <div>
                <label className="form-label-brand">Your Message</label>
                <textarea rows={5} className="form-control form-control-lg rounded-4 p-3 shadow-none form-control-custom" placeholder="Tell us how we can help..." required></textarea>
              </div>

              <div className="pt-2">
                <button 
                  type="submit" 
                  className="btn btn-brand-submit btn-lg fw-bold rounded-pill px-5 py-3 d-flex align-items-center justify-content-center gap-3 w-100 w-sm-auto"
                >
                  Send Message <Send size={18} />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
