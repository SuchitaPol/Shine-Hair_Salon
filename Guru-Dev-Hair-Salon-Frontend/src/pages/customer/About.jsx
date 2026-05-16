import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Star, Sparkles, Scissors, Award, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSalonStore } from '../../store';
import '../../styles/pages/customer/About.css';

export const About = () => {
  const { t } = useTranslation();
  const { regularHours, fetchRegularHours } = useSalonStore();

  React.useEffect(() => {
    if (!regularHours) {
      fetchRegularHours();
    }
  }, [regularHours, fetchRegularHours]);

  const formatTime = (timeString) => {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    let h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h.toString().padStart(2, '0')}:${minutes} ${ampm}`;
  };

  const getBranchShifts = (branchName) => {
    if (!regularHours || !regularHours[branchName]) return [];
    return regularHours[branchName];
  };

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
            <span className="about-section-tag-hero">{t('about.legacyTag')}</span>
            <h1 className="h1 fw-black text-white mb-3">{t('about.heroTitle1')} <span className="about-accent-text">{t('about.heroTitle2')}</span></h1>
            <p className="about-hero-text">
              {t('about.heroText')}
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
               <span className="about-section-tag">{t('about.missionTag')}</span>
               <h2 className="h2 fw-black text-dark mb-3">{t('about.missionTitle')}</h2>
               <p className="about-text mb-4">
                 {t('about.missionText')}
               </p>
               
               <div className="row g-3">
                 <div className="col-6">
                   <div className="about-stat-card p-3">
                     <div className="about-icon-box-small">
                       <Award size={20} />
                     </div>
                     <div>
                       <div className="h4 fw-black mb-0">25+</div>
                       <div className="small fw-bold text-muted">{t('about.awards')}</div>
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
                       <div className="small fw-bold text-muted">{t('about.rating')}</div>
                     </div>
                   </div>
                 </div>
               </div>
            </motion.div>
          </div>
          <div className="col-lg-6">
            <motion.div 
              className="about-image-wrapper"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="about-image-decoration"></div>
              <div className="about-image-container">
                <img 
                  src="/store image 1 clear.png" 
                  alt="GURUDEV Studio Interior" 
                  className="about-main-img"
                />
              </div>
              <div className="about-exp-badge p-4">
                <span className="h3 fw-black mb-1 d-block">10+</span>
                <span className="small d-block fw-bold text-uppercase letter-spacing-1">{t('about.years')}</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Values */}
        <div className="py-5">
           <div className="text-center mb-4">
             <span className="about-section-tag-center">{t('about.standardsTag')}</span>
             <h2 className="h2 fw-black text-dark uppercase">{t('about.standardsTitle')}</h2>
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
                 <h5 className="fw-black mb-2">{t('about.clinicalHygiene')}</h5>
                 <p className="small text-muted mb-0">{t('about.clinicalHygieneDesc')}</p>
               </motion.div>
             </div>
             
             <div className="col-md-4">
               <motion.div className="about-value-card p-4" variants={itemVariants}>
                 <div className="about-value-icon mb-3">
                   <Scissors size={28} />
                 </div>
                 <h5 className="fw-black mb-2">{t('about.technicalMastery')}</h5>
                 <p className="small text-muted mb-0">{t('about.technicalMasteryDesc')}</p>
               </motion.div>
             </div>
             
             <div className="col-md-4">
               <motion.div className="about-value-card p-4" variants={itemVariants}>
                 <div className="about-value-icon mb-3">
                   <Sparkles size={28} />
                 </div>
                 <h5 className="fw-black mb-2">{t('about.eliteProducts')}</h5>
                 <p className="small text-muted mb-0">{t('about.eliteProductsDesc')}</p>
               </motion.div>
             </div>
           </motion.div>
        </div>

        {/* Schedule */}
        <div className="about-hours-section p-4 rounded text-center">
          <div className="mb-4">
            <span className="about-visit-tag">{t('about.scheduleTag')}</span>
            <h2 className="h2 fw-black text-dark mt-3">{t('about.visitTitle')}</h2>
          </div>

          <div className="row g-4 justify-content-center text-start">
            <div className="col-lg-5">
              <div className="about-hour-card p-4">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="about-branch-icon-small">
                    <Scissors size={24} />
                  </div>
                  <h3 className="h5 fw-black mb-0">{t('home.menStudio')}</h3>
                </div>
                
                <div className="d-grid gap-2">
                  {getBranchShifts('Men').length > 0 ? getBranchShifts('Men').map((shift, idx) => (
                    <div key={idx} className={`d-flex justify-content-between ${idx < getBranchShifts('Men').length - 1 ? 'border-bottom pb-2' : 'pt-1'}`}>
                      <span className="small fw-bold text-muted">{shift.shiftName}</span>
                      <span className="small fw-black">{formatTime(shift.startTime)} – {formatTime(shift.endTime)}</span>
                    </div>
                  )) : (
                    <div className="text-center py-2">
                      <span className="small text-muted">{t('admin.schedules.closed')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="about-hour-card p-4">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="about-branch-icon-small">
                    <Sparkles size={24} />
                  </div>
                  <h3 className="h5 fw-black mb-0">{t('home.womenStudio')}</h3>
                </div>
                
                <div className="d-grid gap-2">
                  {getBranchShifts('Women').length > 0 ? getBranchShifts('Women').map((shift, idx) => (
                    <div key={idx} className={`d-flex justify-content-between ${idx < getBranchShifts('Women').length - 1 ? 'border-bottom pb-2' : ''}`}>
                      <span className="small fw-bold text-muted">{shift.shiftName}</span>
                      <span className="small fw-black">{formatTime(shift.startTime)} – {formatTime(shift.endTime)}</span>
                    </div>
                  )) : (
                    <div className="text-center py-2">
                      <span className="small text-muted">{t('admin.schedules.closed')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

