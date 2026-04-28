import React from 'react';
import { MapPin, Phone, Mail, Send, Instagram, Facebook, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';
import '../../styles/pages/customer/Contact.css';

export const Contact = () => {
  return (
    <div className="contact-page-wrapper">
      <div className="container py-5">
        <div className="text-center mb-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="contact-section-tag">GET IN TOUCH</span>
            <h1 className="display-4 fw-black text-dark mb-4">DEFINED <span className="contact-accent-text">RESULTS</span></h1>
            <p className="contact-lead-text">
              Ready for a precision grooming session? Our team provides elite assistance for all your technical styling needs.
            </p>
          </motion.div>
        </div>

        <div className="row g-0 contact-main-card">
          {/* Contact Info */}
          <div className="col-lg-5 contact-info-panel">
            <div className="contact-panel-content">
              <div className="mb-5">
                <h3 className="h3 fw-black mb-4">CONTACT</h3>
                <p className="opacity-75 font-weight-medium">Experience the fusion of technical precision and modern style. Reach out via our direct channels.</p>
              </div>

              <div className="d-grid gap-4">
                <div className="d-flex align-items-center gap-4 contact-item">
                  <div className="contact-icon-box">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <h4 className="contact-item-label">ELITE STUDIO</h4>
                    <p className="mb-0 fw-bold">78 High Street, Downtown District</p>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-4 contact-item">
                  <div className="contact-icon-box">
                    <Phone size={24} />
                  </div>
                  <div>
                    <h4 className="contact-item-label">DIRECT LINE</h4>
                    <p className="mb-0 fw-bold">+91 98765 00001</p>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-4 contact-item">
                  <div className="contact-icon-box">
                    <Mail size={24} />
                  </div>
                  <div>
                    <h4 className="contact-item-label">INQUIRIES</h4>
                    <p className="mb-0 fw-bold">concierge@gurudevsalon.com</p>
                  </div>
                </div>
              </div>

              <div className="contact-social-row">
                <a href="#" className="contact-social-link"><Instagram size={22} /></a>
                <a href="#" className="contact-social-link"><Facebook size={22} /></a>
                <a href="#" className="contact-social-link"><MessageSquare size={22} /></a>
              </div>
            </div>
            
            <div className="contact-schedules-section">
              <h4 className="contact-schedule-title">STUDIO HOURS</h4>
              <div className="d-grid gap-3">
                <div className="contact-schedule-card">
                  <span className="contact-branch-label">ELITE GROOMING</span>
                  <div className="contact-time-info">
                    <div className="d-flex justify-content-between">
                      <span>DAILY:</span>
                      <span className="fw-black">09:00 – 21:00</span>
                    </div>
                  </div>
                </div>
                
                <div className="contact-schedule-card">
                  <span className="contact-branch-label">PREMIUM STYLING</span>
                  <div className="contact-time-info">
                    <div className="d-flex justify-content-between">
                      <span>DAILY:</span>
                      <span className="fw-black">10:00 – 20:00</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="col-lg-7 contact-form-side">
            <span className="contact-subtitle">DIRECT INQUIRY</span>
            <h3 className="h3 fw-black text-dark mb-2">SEND A MESSAGE</h3>
            <p className="text-muted mb-5 font-weight-medium">Our team typically responds within 2 business hours.</p>
            
            <form className="d-grid gap-4" onSubmit={(e) => { e.preventDefault(); alert('Inquiry received. Our team will contact you shortly.'); }}>
              <div className="row g-4">
                <div className="col-sm-6">
                  <label className="contact-form-label">FIRST NAME</label>
                  <input type="text" className="form-control contact-input" placeholder="JOHN" required />
                </div>
                <div className="col-sm-6">
                  <label className="contact-form-label">LAST NAME</label>
                  <input type="text" className="form-control contact-input" placeholder="DOE" required />
                </div>
              </div>
              
              <div>
                <label className="contact-form-label">EMAIL ADDRESS</label>
                <input type="email" className="form-control contact-input" placeholder="JOHN.DOE@EXAMPLE.COM" required />
              </div>
              
              <div>
                <label className="contact-form-label">STUDIO LOCATION</label>
                <select className="form-select contact-input">
                  <option>DOWNTOWN ELITE</option>
                  <option>ROYAL PLAZA ELITE</option>
                </select>
              </div>

              <div>
                <label className="contact-form-label">TECHNICAL INQUIRY</label>
                <textarea rows={4} className="form-control contact-input" placeholder="DESCRIBE YOUR REQUIREMENTS..." required></textarea>
              </div>

              <div className="pt-2">
                <button 
                  type="submit" 
                  className="btn contact-btn-submit"
                >
                  SUBMIT INQUIRY <Send size={18} className="ms-2" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
