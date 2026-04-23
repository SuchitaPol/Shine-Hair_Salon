import React from 'react';
import { Clock, ShieldCheck, Star, Users, Sparkles, CheckCircle, Scissors } from 'lucide-react';
import '../../styles/pages/customer/About.css';

export const About = () => {
  return (
    <div className="bg-white min-vh-100">
      {/* Header */}
      <div className="about-hero-header">
        <div className="about-hero-overlay"></div>
        <img 
          src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&q=80&w=1920" 
          alt="About Luxe Salon" 
          className="about-hero-bg"
        />
        <div className="container position-relative z-index-2 py-5 text-center">
          <span className="section-tag mx-auto" style={{ background: '#ffd400', color: '#ff5f00' }}>Our Story</span>
          <h1 className="display-3 fw-bold text-white mb-4">Dedicated to the Art of <span className="text-gold-premium">Styling</span></h1>
          <p className="text-white opacity-75 mx-auto fs-5 about-hero-text" style={{ maxWidth: '700px' }}>
            Elevating the grooming experience since 2008. We combine traditional techniques with modern innovation to reveal your best self.
          </p>
        </div>
      </div>

      <div className="container py-5 mt-5">
        {/* Legacy Section */}
        <div className="row align-items-center g-5 mb-5 py-4">
          <div className="col-lg-6">
            <div className="pe-lg-5">
               <span className="section-tag">Since 2008</span>
               <h2 className="display-4 fw-bold text-dark mb-4">A Legacy of Excellence</h2>
               <p className="text-muted fs-5 mb-4 leading-relaxed">
                 Founded with a passion for style and a commitment to excellence, Luxe Salon has grown into a leading destination for personal grooming. We understand that every client is unique, which is why we offer personalized consultations and services tailored to your specific needs.
               </p>
               <p className="text-muted fs-5 mb-5 leading-relaxed">
                 Our team of experienced stylists and barbers stay up-to-date with the latest trends and techniques, ensuring you receive the highest quality service every time you visit.
               </p>
               
               <div className="row g-4">
                 <div className="col-sm-6">
                   <div className="d-flex align-items-center gap-3 p-3 rounded-4 bg-light border-start border-4 border-warning">
                     <div className="icon-box-small bg-white shadow-sm">
                       <Users className="text-warning" size={24} />
                     </div>
                     <div>
                       <div className="fw-black h4 mb-0">15+</div>
                       <div className="small text-uppercase tracking-wider fw-bold text-muted">Experts</div>
                     </div>
                   </div>
                 </div>
                 <div className="col-sm-6">
                   <div className="d-flex align-items-center gap-3 p-3 rounded-4 bg-light border-start border-4 border-warning">
                     <div className="icon-box-small bg-white shadow-sm">
                       <Star className="text-warning" size={24} />
                     </div>
                     <div>
                       <div className="fw-black h4 mb-0">5-Star</div>
                       <div className="small text-uppercase tracking-wider fw-bold text-muted">Rated</div>
                     </div>
                   </div>
                 </div>
               </div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="about-image-wrapper">
              <div className="position-relative">
                <img 
                  src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800" 
                  alt="Stylist working" 
                  className="rounded-5 shadow-2xl w-100 about-image border-10 border-white"
                />
                <div className="about-image-experience">
                  <span className="years">15</span>
                  <span className="text">Years Experience</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Our Values */}
        <div className="py-5 my-5">
           <div className="text-center mb-5">
             <span className="section-tag mx-auto">Our Values</span>
             <h2 className="display-5 fw-bold text-dark">What We Stand For</h2>
             <div className="mx-auto mt-3 rounded-pill bg-warning" style={{ width: '80px', height: '4px' }}></div>
           </div>
           
           <div className="row g-4">
             <div className="col-md-4">
               <div className="p-5 rounded-5 text-center value-card h-100 shadow-sm">
                 <div className="value-icon-wrapper">
                   <ShieldCheck size={40} className="text-warning" />
                 </div>
                 <h4 className="fw-bold mb-3 text-dark">Hygiene First</h4>
                 <p className="text-muted mb-0 leading-relaxed">Uncompromising standards for cleanliness and tool sterilization for your safety.</p>
               </div>
             </div>
             
             <div className="col-md-4">
               <div className="p-5 rounded-5 text-center value-card h-100 shadow-sm">
                 <div className="value-icon-wrapper">
                   <Sparkles size={40} className="text-warning" />
                 </div>
                 <h4 className="fw-bold mb-3 text-dark">Premium Quality</h4>
                 <p className="text-muted mb-0 leading-relaxed">We exclusively use top-tier global brands for all treatments and styling products.</p>
               </div>
             </div>
             
             <div className="col-md-4">
               <div className="p-5 rounded-5 text-center value-card h-100 shadow-sm">
                 <div className="value-icon-wrapper">
                   <Users size={40} className="text-warning" />
                 </div>
                 <h4 className="fw-bold mb-3 text-dark">Expert Care</h4>
                 <p className="text-muted mb-0 leading-relaxed">Our team undergoes continuous training in the latest global trends and techniques.</p>
               </div>
             </div>
           </div>
        </div>

        {/* Working Hours & Branches */}
        <div className="rounded-5 p-4 py-md-5 mt-5 hours-container shadow-xl">
          <div className="position-relative z-index-2">
            <div className="text-center mb-5">
              <span className="visit-header-tag mx-auto shadow-sm">Visit Us</span>
              <h2 className="display-5 fw-bold text-white mt-4">Working Hours & Branches</h2>
              <p className="text-white mt-3 mx-auto opacity-90" style={{ maxWidth: '600px', fontWeight: '500' }}>
                We operate two specialized branches to serve you better.
              </p>
            </div>

            <div className="row g-4 justify-content-center">
              <div className="col-lg-5">
                <div className="p-4 p-md-5 h-100 rounded-5 hours-card text-white overflow-hidden">
                  <div className="d-flex align-items-center gap-3 mb-4">
                    <div className="bg-white bg-opacity-20 p-3 rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: '56px', height: '56px' }}>
                      <Scissors size={24} className="text-gold-premium" />
                    </div>
                    <h3 className="h4 fw-bold mb-0">Man Saloon</h3>
                  </div>
                  
                  <div className="d-grid">
                    <div className="hours-divider d-flex justify-content-between align-items-center">
                      <span className="session-badge">Morning Session</span>
                      <span className="text-gold-premium">9:00 AM – 12:00 PM</span>
                    </div>
                    <div className="hours-divider d-flex justify-content-between align-items-center">
                      <span className="session-badge">Evening Session</span>
                      <span className="text-gold-premium">5:00 PM – 8:00 PM</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-2 border-top border-white border-opacity-10 d-flex align-items-center gap-2 text-white text-opacity-75 small fw-medium">
                    <CheckCircle size={14} className="text-gold-premium" />
                    <span>Specialized for classic barbering & precision fades.</span>
                  </div>
                </div>
              </div>

              <div className="col-lg-5">
                <div className="p-4 p-md-5 h-100 rounded-5 hours-card text-white overflow-hidden">
                  <div className="d-flex align-items-center gap-3 mb-4">
                    <div className="bg-white bg-opacity-20 p-3 rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: '56px', height: '56px' }}>
                      <Sparkles size={24} className="text-gold-premium" />
                    </div>
                    <h3 className="h4 fw-bold mb-0">Women Saloon</h3>
                  </div>
                  
                  <div className="d-grid">
                    <div className="hours-divider d-flex justify-content-between align-items-center">
                      <span className="session-badge">Afternoon Session</span>
                      <span className="text-gold-premium">1:00 PM – 4:00 PM</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-2 border-top border-white border-opacity-10 d-flex align-items-center gap-2 text-white text-opacity-75 small fw-medium">
                    <CheckCircle size={14} className="text-gold-premium" />
                    <span>Dedicated to luxury spa & advanced styling.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
