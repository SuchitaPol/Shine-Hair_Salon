import React from 'react';
import { MapPin, Phone, Mail, Send, Instagram, Facebook } from 'lucide-react';
import '../../styles/pages/customer/Contact.css';

export const Contact = () => {
  return (
    <div className="contact-page-wrapper">
      <div className="container py-5">
        <div className="text-center mb-5">
          <span className="contact-section-tag">Connect</span>
          <h1 className="display-3 fw-bold text-dark mb-4">Get in <span className="contact-accent-text">Touch</span></h1>
          <p className="contact-lead-text">
            Whether you have a question about our services or want to share your experience, we're here to listen.
          </p>
        </div>

        <div className="row g-0 contact-main-card">
          {/* Contact Info */}
          <div className="col-lg-5 contact-info-panel">
            <div className="contact-panel-content">
              <div className="mb-5">
                <h3 className="h3 fw-bold mb-4">Contact Information</h3>
                <p className="opacity-75">Reach out through any of these channels or visit us at our locations.</p>
              </div>

              <div className="d-grid gap-4">
                <div className="d-flex align-items-center gap-4 contact-item">
                  <div className="contact-icon-box">
                    <MapPin size={22} />
                  </div>
                  <div>
                    <h4 className="contact-item-label">Our Location</h4>
                    <p className="mb-0 fw-semibold">123 Styling Street, Metro City</p>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-4 contact-item">
                  <div className="contact-icon-box">
                    <Phone size={22} />
                  </div>
                  <div>
                    <h4 className="contact-item-label">Phone Number</h4>
                    <p className="mb-0 fw-semibold">+91 98765 43210</p>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-4 contact-item">
                  <div className="contact-icon-box">
                    <Mail size={22} />
                  </div>
                  <div>
                    <h4 className="contact-item-label">Email Address</h4>
                    <p className="mb-0 fw-semibold">hello@luxesalon.com</p>
                  </div>
                </div>
              </div>

              <div className="contact-social-row">
                <a href="#" className="contact-social-link"><Instagram size={18} /></a>
                <a href="#" className="contact-social-link"><Facebook size={18} /></a>
              </div>
            </div>
            
            <div className="contact-schedules-section">
              <h4 className="contact-schedule-title">Branch Schedules</h4>
              <div className="d-grid gap-3">
                <div className="contact-schedule-card">
                  <span className="contact-branch-label">Man Saloon</span>
                  <div className="contact-time-info">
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
                
                <div className="contact-schedule-card">
                  <span className="contact-branch-label">Women Saloon</span>
                  <div className="contact-time-info">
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
          <div className="col-lg-7 contact-form-side">
            <span className="contact-subtitle">Message Us</span>
            <h3 className="h3 fw-bold text-dark mb-2">Send us a Message</h3>
            <p className="text-muted mb-5">We'll get back to you within 24 hours.</p>
            
            <form className="d-grid gap-4" onSubmit={(e) => { e.preventDefault(); alert('Thank you! Your message has been sent.'); }}>
              <div className="row g-4">
                <div className="col-sm-6">
                  <label className="contact-form-label">First Name</label>
                  <input type="text" className="form-control contact-input" placeholder="Enter first name" required />
                </div>
                <div className="col-sm-6">
                  <label className="contact-form-label">Last Name</label>
                  <input type="text" className="form-control contact-input" placeholder="Enter last name" required />
                </div>
              </div>
              
              <div>
                <label className="contact-form-label">Email Address</label>
                <input type="email" className="form-control contact-input" placeholder="name@example.com" required />
              </div>
              
              <div>
                <label className="contact-form-label">Your Message</label>
                <textarea rows={5} className="form-control contact-input" placeholder="Tell us how we can help..." required></textarea>
              </div>

              <div className="pt-2">
                <button 
                  type="submit" 
                  className="btn contact-btn-submit"
                >
                  Send Message <Send size={18} className="ms-2" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
