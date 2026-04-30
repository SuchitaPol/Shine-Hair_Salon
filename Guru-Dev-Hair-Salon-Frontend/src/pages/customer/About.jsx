import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Star, Sparkles, Scissors, Award } from 'lucide-react';
import '../../styles/pages/customer/About.css';

export const About = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="about-page-wrapper">
      {/* Header */}
      <div className="about-hero">
        <div className="about-hero-overlay"></div>
        <img 
          src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&q=80&w=1920" 
          alt="GURUDEV Studio" 
          className="about-hero-img"
        />
        <div className="container-fluid px-md-5 about-hero-content">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="about-section-tag-hero">THE LEGACY</span>
            <h1 className="h1 fw-black text-white mb-3">PRECISION <span className="about-accent-text">MASTERED</span></h1>
            <p className="about-hero-text">
              GURUDEV is a high-performance studio where technical excellence meets modern aesthetics.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container-fluid px-md-5 py-5">
        {/* Mission Section */}
        <div className="row align-items-center g-4 mb-5">
          <div className="col-lg-6">
            <motion.div 
              className="pe-lg-4"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
               <span className="about-section-tag">OUR MISSION</span>
               <h2 className="h2 fw-black text-dark mb-3">DEFINING THE STANDARD</h2>
               <p className="about-text mb-4">
                 Built on absolute precision, we deliver high-performance grooming for the modern individual. Our stylists are masters of advanced technical cutting and modern styling.
               </p>
               
               <div className="row g-3">
                 <div className="col-6">
                   <div className="about-stat-card p-3">
                     <div className="about-icon-box-small">
                       <Award size={20} />
                     </div>
                     <div>
                       <div className="h4 fw-black mb-0">25+</div>
                       <div className="small fw-bold text-muted">AWARDS</div>
                     </div>
                   </div>
                 </div>
                 <div className="col-6">
                   <div className="about-stat-card p-3">
                     <div className="about-icon-box-small">
                       <Star size={20} />
                     </div>
                     <div>
                       <div className="h4 fw-black mb-0">4.9/5</div>
                       <div className="small fw-bold text-muted">RATING</div>
                     </div>
                   </div>
                 </div>
               </div>
            </motion.div>
          </div>
          <div className="col-lg-6">
            <motion.div 
              className="about-image-container rounded"
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <img 
                src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800" 
                alt="Master Technician" 
                className="about-main-img"
              />
              <div className="about-exp-badge p-3">
                <span className="h3 fw-black mb-0">10+</span>
                <span className="small d-block fw-bold">YEARS</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Values */}
        <div className="py-5">
           <div className="text-center mb-4">
             <span className="about-section-tag-center">STANDARDS</span>
             <h2 className="h2 fw-black text-dark uppercase">THE GURUDEV CODE</h2>
           </div>
           
           <motion.div 
             className="row g-4"
             variants={containerVariants}
             initial="hidden"
             whileInView="visible"
             viewport={{ once: true }}
           >
             <div className="col-md-4">
               <motion.div className="about-value-card p-4" variants={itemVariants}>
                 <div className="about-value-icon mb-3">
                   <ShieldCheck size={28} />
                 </div>
                 <h5 className="fw-black mb-2">CLINICAL HYGIENE</h5>
                 <p className="small text-muted mb-0">Strict medical-grade sterilization. Your health is our priority.</p>
               </motion.div>
             </div>
             
             <div className="col-md-4">
               <motion.div className="about-value-card p-4" variants={itemVariants}>
                 <div className="about-value-icon mb-3">
                   <Scissors size={28} />
                 </div>
                 <h5 className="fw-black mb-2">TECHNICAL MASTERY</h5>
                 <p className="small text-muted mb-0">Continuous training in international grooming standards.</p>
               </motion.div>
             </div>
             
             <div className="col-md-4">
               <motion.div className="about-value-card p-4" variants={itemVariants}>
                 <div className="about-value-icon mb-3">
                   <Sparkles size={28} />
                 </div>
                 <h5 className="fw-black mb-2">ELITE PRODUCTS</h5>
                 <p className="small text-muted mb-0">Exclusive use of high-performance clinical products.</p>
               </motion.div>
             </div>
           </motion.div>
        </div>

        {/* Schedule */}
        <div className="about-hours-section p-4 rounded text-center">
          <div className="mb-4">
            <span className="about-visit-tag">SCHEDULE</span>
            <h2 className="h2 fw-black text-dark mt-3">VISIT OUR STUDIOS</h2>
          </div>

          <div className="row g-4 justify-content-center text-start">
            <div className="col-lg-5">
              <div className="about-hour-card p-4">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="about-branch-icon-small">
                    <Scissors size={24} />
                  </div>
                  <h3 className="h5 fw-black mb-0">MEN'S STUDIO</h3>
                </div>
                
                <div className="d-grid gap-2">
                  <div className="d-flex justify-content-between border-bottom pb-2">
                    <span className="small fw-bold text-muted">MORNING</span>
                    <span className="small fw-black">09:00 AM – 12:00 PM</span>
                  </div>
                  <div className="d-flex justify-content-between pt-1">
                    <span className="small fw-bold text-muted">EVENING</span>
                    <span className="small fw-black">05:00 PM – 08:00 PM</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="about-hour-card p-4">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="about-branch-icon-small">
                    <Sparkles size={24} />
                  </div>
                  <h3 className="h5 fw-black mb-0">WOMEN'S STUDIO</h3>
                </div>
                
                <div className="d-grid gap-2">
                  <div className="d-flex justify-content-between">
                    <span className="small fw-bold text-muted">AFTERNOON</span>
                    <span className="small fw-black">01:00 PM – 04:00 PM</span>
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

