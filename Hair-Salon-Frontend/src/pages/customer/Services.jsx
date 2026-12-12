import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useSalonStore } from '../../store';
import { AutoTranslate } from '../../components/common/AutoTranslate';
import { Clock, Loader2, X, Scissors, Sparkles, ChevronRight, Star, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { getAllServices } from '../../api/salonServiceApi';
import '../../styles/pages/customer/Services.css';

export const Services = () => {
  const { t } = useTranslation();
  const { services, setServices } = useSalonStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchServices = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getAllServices();
        setServices(data);
      } catch (err) {
        console.error('Failed to fetch services:', err);
        setError(t('services.errorText'));
        setServices([]); 
      } finally {
        setIsLoading(false);
      }
    };

    fetchServices();
  }, [setServices, t]);

  const menServices = services.filter(s => s.branch === 'Men' || s.branch === 'Both');
  const womenServices = services.filter(s => s.branch === 'Women' || s.branch === 'Both');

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
    <div className="services-page-wrapper">
      {/* Full Background Hero Section */}
      <div className="services-hero-about-style">
        <div className="services-hero-overlay"></div>
        <img 
          src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=1920" 
          alt="GURUDEV Salon" 
          className="services-hero-bg-img"
        />
        <div className="container services-hero-content-about">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <span className="services-section-tag-hero">{t('services.servicesTag')}</span>
            <h1 className="display-5 fw-black text-white mb-3">{t('services.listTitle1')} <span className="text-red">{t('services.listTitle2')}</span></h1>
            <p className="services-hero-text-about">
              {t('services.heroText')}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container-fluid px-0 py-4 mt-2">
        {isLoading ? (
          <div className="services-loading-state text-center py-5">
            <Loader2 className="animate-spin text-red mb-3" size={40} />
            <p className="uppercase fw-black small letter-spacing-2">{t('services.loading')}</p>
          </div>
        ) : error ? (
          <div className="services-error-box p-5 text-center">
            <X size={40} className="text-red mb-3" />
            <h3 className="fw-black uppercase display-6">{t('services.errorTitle')}</h3>
            <p className="lead text-muted">{error}</p>
            <button onClick={() => window.location.reload()} className="btn btn-premium btn-premium-primary mt-3">
              {t('common.tryAgain')}
            </button>
          </div>
        ) : (
          <div className="services-content-main px-md-5">
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="row g-4 mx-0"
            >
              {/* Men's Services Column */}
              <div className="col-lg-6">
                <div className="services-cat-header-about">
                  <span className="about-section-tag">{t('services.forMen')}</span>
                  <h2 className="h3 fw-black text-dark mb-2">{t('services.menServices')}</h2>
                  <p className="text-muted mb-3 font-weight-medium small">
                    {t('services.menDesc')}
                  </p>
                </div>

                <div className="services-menu-list">
                  {menServices.map((service) => (
                    <motion.div 
                      key={service.id} 
                      variants={itemVariants}
                      className="services-menu-item"
                    >
                      <div className="d-flex justify-content-between align-items-baseline mb-1">
                        <h4 className="service-name-about">
                          <AutoTranslate text={service.name} i18nKey={`services.items.${service.name}`} />
                        </h4>
                        <div className="service-line-connector"></div>
                        <span className="service-price-about">₹{service.price}</span>
                      </div>
                      <div className="service-meta-about">
                        <span><Clock size={12} className="me-2 text-red" /> {service.duration} {t('common.mins')}</span>
                        {service.branch === 'Both' && <span className="unisex-tag-about">{t('common.unisex')}</span>}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Women's Services Column */}
              <div className="col-lg-6">
                <div className="services-cat-header-about">
                  <span className="about-section-tag">{t('services.forHer')}</span>
                  <h2 className="h3 fw-black text-dark mb-2">{t('services.womenServices')}</h2>
                  <p className="text-muted mb-3 font-weight-medium small">
                    {t('services.womenDesc')}
                  </p>
                </div>

                <div className="services-menu-list">
                  {womenServices.map((service) => (
                    <motion.div 
                      key={service.id} 
                      variants={itemVariants}
                      className="services-menu-item"
                    >
                      <div className="d-flex justify-content-between align-items-baseline mb-1">
                        <h4 className="service-name-about">
                          <AutoTranslate text={service.name} i18nKey={`services.items.${service.name}`} />
                        </h4>
                        <div className="service-line-connector"></div>
                        <span className="service-price-about">₹{service.price}</span>
                      </div>
                      <div className="service-meta-about">
                        <span><Clock size={12} className="me-2 text-red" /> {service.duration} {t('common.mins')}</span>
                        {service.branch === 'Both' && <span className="unisex-tag-about">{t('common.unisex')}</span>}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Quality Standard Section */}
            <div className="mt-4 pt-4 border-top border-dark border-opacity-10">
              <div className="row g-3 justify-content-center">
                <div className="col-6 col-md-3">
                  <div className="service-value-mini">
                    <ShieldCheck size={20} className="text-red mb-1" />
                    <h5 className="fw-black uppercase x-small">{t('home.trustClean')}</h5>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="service-value-mini">
                    <Star size={20} className="text-red mb-1" />
                    <h5 className="fw-black uppercase x-small">{t('home.trustExperts')}</h5>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="service-value-mini">
                    <Scissors size={20} className="text-red mb-1" />
                    <h5 className="fw-black uppercase x-small">{t('services.bestTools')}</h5>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="service-value-mini">
                    <Sparkles size={20} className="text-red mb-1" />
                    <h5 className="fw-black uppercase x-small">{t('services.premiumCare')}</h5>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="text-center mt-4 pt-2 mb-4">
              <Link to="/booking" className="btn btn-premium btn-premium-primary px-4 py-2">
                {t('services.bookButton')}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
