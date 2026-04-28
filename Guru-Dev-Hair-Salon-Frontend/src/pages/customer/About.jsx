import React from 'react';
import { motion } from 'framer-motion';
import { Clock, ShieldCheck, Star, Users, Sparkles, Scissors, Heart, Award } from 'lucide-react';
import '../../styles/pages/customer/About.css';

export const About = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="about-page-wrapper">
      {/* Header */}
      <div className="about-hero">
        <div className="about-hero-overlay"></div>
        <img 
          src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&q=80&w=1920" 
          alt="GURUDEV Elite Studio" 
          className="about-hero-img"
        />
        <div className="container about-hero-content">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <span className="about-section-tag-hero">THE LEGACY</span>
            <h1 className="display-3 fw-black text-white mb-4">PRECISION <span className="about-accent-text">MASTERED</span></h1>
            <p className="about-hero-text">
              Defining elite grooming since 2024. GURUDEV is a high-performance studio where technical excellence meets modern aesthetics.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container py-5 mt-5">
        {/* Legacy Section */}
        <div className="row align-items-center g-5 mb-5 py-4">
          <div className="col-lg-6">
            <motion.div 
              className="pe-lg-5"
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
               <span className="about-section-tag">OUR MISSION</span>
               <h2 className="display-4 fw-black text-dark mb-4">DEFINING THE <br />STANDARD</h2>
               <p className="about-text font-weight-medium">
                 GURUDEV was built on a single principle: absolute precision. We don't just provide services; we deliver high-performance grooming for the modern individual who demands excellence.
               </p>
               <p className="about-text">
                 Every stylist at GURUDEV is a master of their craft, trained in advanced technical cutting and modern styling. We utilize elite-grade tools and premium clinical products to ensure every result is sharp, defined, and durable.
               </p>
               
               <div className="row g-4 mt-2">
                 <div className="col-sm-6">
                   <div className="about-stat-card">
                     <div className="about-icon-box">
                       <Award size={24} />
                     </div>
                     <div>
                       <div className="about-stat-number">25+</div>
                       <div className="about-stat-label">INDUSTRY AWARDS</div>
                     </div>
                   </div>
                 </div>
                 <div className="col-sm-6">
                   <div className="about-stat-card">
                     <div className="about-icon-box">
                       <Star size={24} />
                     </div>
                     <div>
                       <div className="about-stat-number">4.9/5</div>
                       <div className="about-stat-label">CLIENT RATING</div>
                     </div>
                   </div>
                 </div>
               </div>
            </motion.div>
          </div>
          <div className="col-lg-6">
            <motion.div 
              className="about-image-container"
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <img 
                src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800" 
                alt="Master Technician" 
                className="about-main-img"
              />
              <div className="about-exp-badge">
                <span className="years">10+</span>
                <span className="text">YEARS MASTERY</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Our Values */}
        <div className="py-5 my-5">
           <div className="text-center mb-5">
             <span className="about-section-tag-center">STANDARDS</span>
             <h2 className="display-5 fw-black text-dark uppercase">THE GURUDEV CODE</h2>
           </div>
           
           <motion.div 
             className="row g-4"
             variants={containerVariants}
             initial="hidden"
             whileInView="visible"
             viewport={{ once: true }}
           >
             <div className="col-md-4">
               <motion.div className="about-value-card" variants={itemVariants}>
                 <div className="about-value-icon">
                   <ShieldCheck size={32} />
                 </div>
                 <h4 className="fw-black mb-3">CLINICAL HYGIENE</h4>
                 <p className="text-muted mb-0 font-weight-medium">Strict medical-grade sterilization protocols. Your health is our absolute priority.</p>
               </motion.div>
             </div>
             
             <div className="col-md-4">
               <motion.div className="about-value-card" variants={itemVariants}>
                 <div className="about-value-icon">
                   <Users size={32} />
                 </div>
                 <h4 className="fw-black mb-3">TECHNICAL MASTERY</h4>
                 <p className="text-muted mb-0 font-weight-medium">Our team undergoes continuous advanced training in international grooming standards.</p>
               </motion.div>
             </div>
             
             <div className="col-md-4">
               <motion.div className="about-value-card" variants={itemVariants}>
                 <div className="about-value-icon">
                   <Sparkles size={32} />
                 </div>
                 <h4 className="fw-black mb-3">ELITE PRODUCTS</h4>
                 <p className="text-muted mb-0 font-weight-medium">We exclusively use high-performance clinical products from world-leading laboratory brands.</p>
               </motion.div>
             </div>
           </motion.div>
        </div>

        {/* Schedule */}
        <div className="about-hours-section text-center">
          <div className="mb-5">
            <span className="about-visit-tag">SCHEDULE</span>
            <h2 className="display-5 fw-black text-dark mt-4">VISIT OUR STUDIOS</h2>
          </div>

          <div className="row g-5 justify-content-center text-start">
            <div className="col-lg-5">
              <div className="about-hour-card">
                <div className="d-flex align-items-center gap-3 mb-4">
                  <div className="about-branch-icon">
                    <Scissors size={28} />
                  </div>
                  <h3 className="h4 fw-black mb-0">ELITE GROOMING</h3>
                </div>
                
                <div className="d-grid gap-2">
                  <div className="about-hour-row">
                    <span className="about-session">DAILY SESSIONS</span>
                    <span className="about-time">09:00 – 21:00</span>
                  </div>
                  <p className="text-muted small mt-3 font-weight-bold">PRECISION CUTTING • BEARD DESIGN • CLINICAL SKINCARE</p>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="about-hour-card">
                <div className="d-flex align-items-center gap-3 mb-4">
                  <div className="about-branch-icon">
                    <Sparkles size={28} />
                  </div>
                  <h3 className="h4 fw-black mb-0">PREMIUM STYLING</h3>
                </div>
                
                <div className="d-grid gap-2">
                  <div className="about-hour-row">
                    <span className="about-session">DAILY SESSIONS</span>
                    <span className="about-time">10:00 – 20:00</span>
                  </div>
                  <p className="text-muted small mt-3 font-weight-bold">TECHNICAL COLOR • MASTER STYLING • THERAPEUTIC CARE</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
