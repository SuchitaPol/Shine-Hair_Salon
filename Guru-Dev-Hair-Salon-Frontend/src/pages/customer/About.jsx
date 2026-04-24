import React from 'react';
import { Clock, ShieldCheck, Star, Users, Sparkles, CheckCircle, Scissors } from 'lucide-react';
import '../../styles/pages/customer/About.css';

export const About = () => {
  return (
    <div className="about-page-wrapper">
      {/* Header */}
      <div className="about-hero">
        <div className="about-hero-overlay"></div>
        <img 
          src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&q=80&w=1920" 
          alt="About Luxe Salon" 
          className="about-hero-img"
        />
        <div className="container about-hero-content">
          <span className="about-section-tag-hero">Our Story</span>
          <h1 className="display-3 fw-bold text-white mb-4">Dedicated to the Art of <span className="about-accent-text">Styling</span></h1>
          <p className="about-hero-text">
            Elevating the grooming experience since 2008. We combine traditional techniques with modern innovation to reveal your best self.
          </p>
        </div>
      </div>

      <div className="container py-5 mt-5">
        {/* Legacy Section */}
        <div className="row align-items-center g-5 mb-5 py-4">
          <div className="col-lg-6">
            <div className="pe-lg-5">
               <span className="about-section-tag">Since 2008</span>
               <h2 className="display-4 fw-bold text-dark mb-4">A Legacy of Excellence</h2>
               <p className="about-text">
                 Founded with a passion for style and a commitment to excellence, Luxe Salon has grown into a leading destination for personal grooming. We understand that every client is unique, which is why we offer personalized consultations and services tailored to your specific needs.
               </p>
               <p className="about-text">
                 Our team of experienced stylists and barbers stay up-to-date with the latest trends and techniques, ensuring you receive the highest quality service every time you visit.
               </p>
               
               <div className="row g-4">
                 <div className="col-sm-6">
                   <div className="about-stat-card">
                     <div className="about-icon-box">
                       <Users size={24} />
                     </div>
                     <div>
                       <div className="about-stat-number">15+</div>
                       <div className="about-stat-label">Experts</div>
                     </div>
                   </div>
                 </div>
                 <div className="col-sm-6">
                   <div className="about-stat-card">
                     <div className="about-icon-box">
                       <Star size={24} />
                     </div>
                     <div>
                       <div className="about-stat-number">5-Star</div>
                       <div className="about-stat-label">Rated</div>
                     </div>
                   </div>
                 </div>
               </div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="about-image-container">
              <img 
                src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800" 
                alt="Stylist working" 
                className="about-main-img"
              />
              <div className="about-exp-badge">
                <span className="years">15</span>
                <span className="text">Years Experience</span>
              </div>
            </div>
          </div>
        </div>

        {/* Our Values */}
        <div className="py-5 my-5">
           <div className="text-center mb-5">
             <span className="about-section-tag-center">Our Values</span>
             <h2 className="display-5 fw-bold text-dark">What We Stand For</h2>
           </div>
           
           <div className="row g-4">
             <div className="col-md-4">
               <div className="about-value-card">
                 <div className="about-value-icon">
                   <ShieldCheck size={40} />
                 </div>
                 <h4 className="fw-bold mb-3">Hygiene First</h4>
                 <p className="text-muted mb-0">Uncompromising standards for cleanliness and tool sterilization for your safety.</p>
               </div>
             </div>
             
             <div className="col-md-4">
               <div className="about-value-card">
                 <div className="about-value-icon">
                   <Sparkles size={40} />
                 </div>
                 <h4 className="fw-bold mb-3">Premium Quality</h4>
                 <p className="text-muted mb-0">We exclusively use top-tier global brands for all treatments and styling products.</p>
               </div>
             </div>
             
             <div className="col-md-4">
               <div className="about-value-card">
                 <div className="about-value-icon">
                   <Users size={40} />
                 </div>
                 <h4 className="fw-bold mb-3">Expert Care</h4>
                 <p className="text-muted mb-0">Our team undergoes continuous training in the latest global trends and techniques.</p>
               </div>
             </div>
           </div>
        </div>

        {/* Working Hours & Branches */}
        <div className="about-hours-section">
          <div className="text-center mb-5">
            <span className="about-visit-tag">Visit Us</span>
            <h2 className="display-5 fw-bold text-dark mt-4">Working Hours & Branches</h2>
          </div>

          <div className="row g-4 justify-content-center">
            <div className="col-lg-5">
              <div className="about-hour-card">
                <div className="d-flex align-items-center gap-3 mb-4">
                  <div className="about-branch-icon">
                    <Scissors size={24} />
                  </div>
                  <h3 className="h4 fw-bold mb-0">Man Saloon</h3>
                </div>
                
                <div className="d-grid gap-3">
                  <div className="about-hour-row">
                    <span className="about-session">Morning Session</span>
                    <span className="about-time">9:00 AM – 12:00 PM</span>
                  </div>
                  <div className="about-hour-row">
                    <span className="about-session">Evening Session</span>
                    <span className="about-time">5:00 PM – 8:00 PM</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="about-hour-card">
                <div className="d-flex align-items-center gap-3 mb-4">
                  <div className="about-branch-icon">
                    <Sparkles size={24} />
                  </div>
                  <h3 className="h4 fw-bold mb-0">Women Saloon</h3>
                </div>
                
                <div className="d-grid gap-3">
                  <div className="about-hour-row">
                    <span className="about-session">Afternoon Session</span>
                    <span className="about-time">1:00 PM – 4:00 PM</span>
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
