import React from 'react';
import { MapPin, Phone, Mail, Send, Instagram, Facebook, MessageSquare, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';
import '../../styles/pages/customer/Contact.css';
import { useSalonStore } from '../../store';

export const Contact = () => {
  const { t } = useTranslation();
  const { schedules, fetchSchedules } = useSalonStore();

  React.useEffect(() => {
    if (schedules.length === 0) {
      fetchSchedules();
    }
  }, [schedules.length, fetchSchedules]);

  const getContactWorkingHours = React.useCallback(() => {
    if (schedules.length === 0) return { week: "09:00 - 20:00", weekend: "10:00 - 18:00" };

    const getRange = (days) => {
      const activeSchedules = schedules.filter(s => days.includes(s.dayOfWeek) && !s.isClosed);
      if (activeSchedules.length === 0) return "Closed";

      let minStart = "23:59:59";
      let maxEnd = "00:00:00";

      activeSchedules.forEach(s => {
        s.shifts.forEach(shift => {
          if (shift.startTime < minStart) minStart = shift.startTime;
          if (shift.endTime > maxEnd) maxEnd = shift.endTime;
        });
      });

      if (minStart === "23:59:59") return "Closed";

      const format = (t) => t.split(':').slice(0, 2).join(':');
      return `${format(minStart)} - ${format(maxEnd)}`;
    };

    return {
      week: getRange([1, 2, 3, 4, 5]),
      weekend: getRange([6, 7])
    };
  }, [schedules]);

  const hours = getContactWorkingHours();

  return (
    <div className="contact-page-wrapper">
      {/* About-Style Hero */}
      <div className="contact-hero-about-style">
        <div className="contact-hero-overlay"></div>
        <img 
          src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&q=80&w=1920" 
          alt="GURUDEV Salon Contact" 
          className="contact-hero-bg-img"
        />
        <div className="container contact-hero-content-about">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <span className="contact-section-tag-hero">{t('contact.contactTag')}</span>
            <h1 className="display-5 fw-black text-white mb-3">{t('contact.heroTitle1')} <span className="text-red">{t('contact.heroTitle2')}</span></h1>
            <p className="contact-hero-text-about">
              {t('contact.heroText')}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container-fluid px-md-5 py-4 mt-2">
        <div className="row g-5">
          {/* Contact Info Column */}
          <div className="col-lg-4">
            <div className="contact-info-column">
              <span className="about-section-tag">{t('contact.findUs')}</span>
              <h2 className="h2 fw-black text-dark mb-3">{t('contact.getTitle')}</h2>
              <p className="text-muted mb-4 font-weight-medium">
                {t('contact.getLead')}
              </p>

              <div className="d-grid gap-4">
                <div className="d-flex align-items-start gap-3">
                  <div className="contact-icon-box-small">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h4 className="contact-info-label-small">{t('contact.address')}</h4>
                    <p className="mb-0 text-dark fw-bold">{t('contact.addressMen')}</p>
                  </div>
                </div>

                <div className="d-flex align-items-start gap-3">
                  <div className="contact-icon-box-small">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h4 className="contact-info-label-small">{t('contact.address')} (Women)</h4>
                    <p className="mb-0 text-dark fw-bold">{t('contact.addressWomen')}</p>
                  </div>
                </div>

                <div className="d-flex align-items-start gap-3">
                  <div className="contact-icon-box-small">
                    <Phone size={20} />
                  </div>
                  <div>
                    <h4 className="contact-info-label-small">{t('contact.phone')}</h4>
                    <p className="mb-0 text-dark fw-bold">+91 98765 00001</p>
                  </div>
                </div>

                <div className="d-flex align-items-start gap-3">
                  <div className="contact-icon-box-small">
                    <Mail size={20} />
                  </div>
                  <div>
                    <h4 className="contact-info-label-small">{t('contact.email')}</h4>
                    <p className="mb-0 text-dark fw-bold">hello@gurudevsalon.com</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-top">
                <h4 className="contact-info-label-small mb-3">{t('contact.followUs')}</h4>
                <div className="d-flex gap-2">
                  <a href="#" className="contact-social-btn"><Instagram size={18} /></a>
                  <a href="#" className="contact-social-btn"><Facebook size={18} /></a>
                  <a href="#" className="contact-social-btn"><MessageSquare size={18} /></a>
                </div>
              </div>

              <div className="mt-5 pt-4 border-top">
                <h4 className="contact-info-label-small mb-3">{t('contact.workingHours')}</h4>
                <div className="working-hours-item mb-4">
                  <div className="fw-black text-dark mb-2 uppercase letter-spacing-1">{t('home.menStudio')}</div>
                  <div className="small fw-bold text-muted d-flex justify-content-between mb-1">
                    <span>{t('contact.morningSession')}</span>
                    <span className="text-dark">09:00 AM - 12:00 PM</span>
                  </div>
                  <div className="small fw-bold text-muted d-flex justify-content-between">
                    <span>{t('contact.eveningSession')}</span>
                    <span className="text-dark">05:00 PM - 08:00 PM</span>
                  </div>
                </div>
                <div className="working-hours-item">
                  <div className="fw-black text-dark mb-2 uppercase letter-spacing-1">{t('home.womenStudio')}</div>
                  <div className="small fw-bold text-muted d-flex justify-content-between">
                    <span>{t('contact.afternoonSession')}</span>
                    <span className="text-dark">01:00 PM - 04:00 PM</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="col-lg-8">
            <div className="contact-form-card-premium">
              <h3 className="h3 fw-black text-dark mb-2 text-center">{t('contact.sendMessage')}</h3>
              <p className="text-muted mb-5 font-weight-medium text-center">{t('contact.formLead')}</p>
              
              <form className="d-grid gap-4" onSubmit={(e) => { 
                e.preventDefault(); 
                Swal.fire({
                  title: t('contact.successAlert') || 'Message Sent!',
                  text: t('contact.successLead') || 'We will contact you shortly.',
                  icon: 'success',
                  confirmButtonColor: '#000'
                }); 
              }}>
                <div className="row g-4">
                  <div className="col-md-6">
                    <label className="contact-form-label-simple">{t('contact.yourName')}</label>
                    <input type="text" className="form-control contact-input-premium" placeholder={t('contact.namePlaceholder')} required />
                  </div>
                  <div className="col-md-6">
                    <label className="contact-form-label-simple">{t('contact.emailAddress')}</label>
                    <input type="email" className="form-control contact-input-premium" placeholder={t('contact.emailPlaceholder')} required />
                  </div>
                </div>
                
                <div className="row g-4">
                  <div className="col-md-6">
                    <label className="contact-form-label-simple">{t('contact.phoneNumber')}</label>
                    <input type="tel" className="form-control contact-input-premium" placeholder={t('contact.phonePlaceholder')} required />
                  </div>
                  <div className="col-md-6">
                    <label className="contact-form-label-simple">{t('contact.selectSalon')}</label>
                    <select className="form-select contact-input-premium">
                      <option>{t('contact.downtownSalon')}</option>
                      <option>{t('contact.royalPlazaSalon')}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="contact-form-label-simple">{t('contact.yourMessage')}</label>
                  <textarea rows={5} className="form-control contact-input-premium" placeholder={t('contact.messagePlaceholder')} required></textarea>
                </div>

                <div className="pt-2">
                  <button 
                    type="submit" 
                    className="btn btn-premium btn-premium-primary px-5 py-3 w-100"
                  >
                    {t('contact.sendButton')} <Send size={18} className="ms-2" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
