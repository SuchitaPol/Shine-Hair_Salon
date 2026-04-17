import React from 'react';
import { MapPin, Phone, Mail, Send } from 'lucide-react';
import '../../../styles/pages/customer/Contact.css';

export const Contact = () => {
  return (
    <div className="bg-light min-vh-100 py-5">
      <div className="container py-4">
        <div className="text-center mb-5">
          <h1 className="display-4 fw-bold text-dark mb-4">Contact Us</h1>
          <div className="mx-auto rounded-pill mb-4 contact-divider-pill"></div>
          <p className="text-secondary mx-auto fs-5" style={{ maxWidth: '700px' }}>
            Have questions or need assistance? Reach out to us and our friendly team will be happy to help you.
          </p>
        </div>

        <div className="row g-0 bg-white rounded-4 shadow-lg overflow-hidden border">
          {/* Contact Info */}
          <div className="col-lg-5 text-white p-4 p-md-5 d-flex flex-column justify-content-between position-relative overflow-hidden contact-info-container">
            <div className="contact-blur-decoration"></div>
            
            <div className="position-relative z-1 d-grid gap-5">
              <div>
                <h3 className="h3 fw-bold mb-4 contact-title-amber">Get in Touch</h3>
                <p className="text-white-50">Fill out the form and our team will get back to you within 24 hours.</p>
              </div>

              <div className="d-grid gap-4">
                <div className="d-flex align-items-start gap-4">
                  <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 contact-icon-box">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <h4 className="h5 fw-bold mb-1">Our Location</h4>
                    <p className="text-white-50 small lh-base mb-0">
                      123 Style Avenue, Fashion District<br/>
                      Metro City, NY 10001
                    </p>
                  </div>
                </div>

                <div className="d-flex align-items-start gap-4">
                  <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 contact-icon-box">
                    <Phone size={24} />
                  </div>
                  <div>
                    <h4 className="h5 fw-bold mb-1">Phone Number</h4>
                    <p className="text-white-50 small mb-0">+1 (555) 123-4567</p>
                  </div>
                </div>

                <div className="d-flex align-items-start gap-4">
                  <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 contact-icon-box">
                    <Mail size={24} />
                  </div>
                  <div>
                    <h4 className="h5 fw-bold mb-1">Email Address</h4>
                    <p className="text-white-50 small mb-0">hello@luxesalon.com</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="position-relative z-1 mt-5 pt-5 border-top border-secondary">
              <h4 className="h6 fw-bold mb-3 contact-title-amber">Opening Hours Overview</h4>
              <div className="d-flex flex-column gap-2 text-white-50 small">
                <div className="d-flex justify-content-between"><span>Men's Salon:</span> <span>9am-12pm, 5pm-8pm</span></div>
                <div className="d-flex justify-content-between"><span>Women's Salon:</span> <span>1pm-4pm</span></div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="col-lg-7 p-4 p-md-5">
            <h3 className="h3 fw-bold text-dark mb-5">Send us a Message</h3>
            
            <form className="d-grid gap-4" onSubmit={(e) => { e.preventDefault(); alert('Message sent successfully!'); }}>
              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label small fw-bold text-secondary">First Name</label>
                  <input type="text" className="form-control form-control-lg border-light bg-light rounded-3 shadow-none" placeholder="John" required />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-bold text-secondary">Last Name</label>
                  <input type="text" className="form-control form-control-lg border-light bg-light rounded-3 shadow-none" placeholder="Doe" required />
                </div>
              </div>
              
              <div>
                <label className="form-label small fw-bold text-secondary">Email Address</label>
                <input type="email" className="form-control form-control-lg border-light bg-light rounded-3 shadow-none" placeholder="john@example.com" required />
              </div>
              
              <div>
                <label className="form-label small fw-bold text-secondary">Message</label>
                <textarea rows={4} className="form-control form-control-lg border-light bg-light rounded-3 p-3 shadow-none contact-textarea" placeholder="How can we help you?" required></textarea>
              </div>

              <button 
                type="submit" 
                className="btn btn-warning btn-lg fw-bold rounded-3 py-3 d-flex align-items-center justify-content-center gap-2 text-white border-0 mt-2 contact-button-primary"
              >
                Send Message <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
