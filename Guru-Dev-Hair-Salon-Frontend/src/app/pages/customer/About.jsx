import React from 'react';
import { Clock } from 'lucide-react';
import '../../../styles/pages/customer/About.css';

export const About = () => {
  return (
    <div className="bg-white min-vh-100">
      {/* Header */}
      <div className="bg-dark text-white py-5 text-center px-4 about-hero-header">
        <div className="container py-4">
          <h1 className="display-4 fw-bold mb-4">About Luxe Salon</h1>
          <p className="text-white-50 mx-auto fs-5 about-hero-text">Your premier destination for luxury hair care and styling. We bring out the best version of you.</p>
        </div>
      </div>

      <div className="container py-5">
        <div className="row align-items-center g-5 mb-5 py-4">
          <div className="col-md-6">
            <div className="pe-md-4">
               <h2 className="display-6 fw-bold text-dark mb-4">Our Story</h2>
               <p className="text-secondary fs-5 mb-4">
                 Founded with a passion for style and a commitment to excellence, Luxe Salon has grown into a leading destination for personal grooming. We understand that every client is unique, which is why we offer personalized consultations and services tailored to your specific needs.
               </p>
               <p className="text-secondary fs-5 mb-0">
                 Our team of experienced stylists and barbers stay up-to-date with the latest trends and techniques, ensuring you receive the highest quality service every time you visit. From classic cuts to modern styles, we've got you covered.
               </p>
            </div>
          </div>
          <div className="col-md-6">
            <div className="about-image-wrapper">
              <div className="about-image-decoration"></div>
              <img 
                src="https://images.unsplash.com/photo-1761931403663-050fbd8fb4c8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYWlyZHJlc3NlciUyMHdvcmtpbmd8ZW58MXx8fHwxNzczMzg1MjIzfDA&ixlib=rb-4.1.0&q=80&w=1080" 
                alt="Stylist working" 
                className="rounded-4 shadow-lg w-100 about-image"
              />
            </div>
          </div>
        </div>

        {/* Working Hours & Branches */}
        <div className="bg-light rounded-4 p-4 p-md-5 border shadow-sm mt-5">
          <div className="text-center mb-5">
            <h2 className="h2 fw-bold text-dark">Working Hours & Branches</h2>
            <div className="mx-auto mt-4 rounded-pill about-section-divider"></div>
            <p className="text-secondary mt-4 mx-auto about-hero-text">We operate two dedicated branches to serve you better, each with tailored working hours.</p>
          </div>

          <div className="row g-4">
            <div className="col-md-6">
              <div className="bg-white p-4 h-100 rounded-4 shadow-sm border d-flex flex-column align-items-center text-center">
                <div className="rounded-circle d-flex align-items-center justify-content-center mb-4 shadow about-card-icon about-card-icon-men">
                  <Clock size={32} />
                </div>
                <h3 className="h4 fw-bold text-dark mb-4">Men's Salon</h3>
                <div className="w-100 px-3">
                  <div className="about-shift-row">
                    <span className="text-muted">Morning Shift</span>
                    <span className="fw-bold text-dark">9:00 AM – 12:00 PM</span>
                  </div>
                  <div className="about-shift-row">
                    <span className="text-muted">Evening Shift</span>
                    <span className="fw-bold text-dark">5:00 PM – 8:00 PM</span>
                  </div>
                </div>
                <p className="small text-muted mt-4 mb-0 italic">Open daily except major public holidays.</p>
              </div>
            </div>

            <div className="col-md-6">
              <div className="bg-white p-4 h-100 rounded-4 shadow-sm border d-flex flex-column align-items-center text-center">
                <div className="rounded-circle d-flex align-items-center justify-content-center mb-4 shadow about-card-icon about-card-icon-women">
                  <Clock size={32} />
                </div>
                <h3 className="h4 fw-bold mb-4 about-women-title">Women's Salon</h3>
                <div className="w-100 px-3">
                  <div className="about-shift-row">
                    <span className="text-muted">Afternoon Shift</span>
                    <span className="fw-bold text-dark">1:00 PM – 4:00 PM</span>
                  </div>
                </div>
                <p className="small text-muted mt-4 mb-0 italic">Exclusive scheduling for personalized attention.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
