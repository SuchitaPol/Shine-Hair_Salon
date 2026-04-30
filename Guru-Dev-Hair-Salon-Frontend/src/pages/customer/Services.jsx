import React, { useEffect, useState } from 'react';
import { useSalonStore } from '../../store';
import { Clock, Loader2, X, Scissors, Sparkles, ChevronRight, Star, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { getAllServices } from '../../api/salonServiceApi';
import '../../styles/pages/customer/Services.css';

export const Services = () => {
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
        setError('Unable to load our services at this time. Please try again later.');
        setServices([]); 
      } finally {
        setIsLoading(false);
      }
    };

    fetchServices();
  }, [setServices]);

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
            <span className="services-section-tag-hero">OUR SERVICES</span>
            <h1 className="display-3 fw-black text-white mb-4">SERVICE <span className="text-red">LIST</span></h1>
            <p className="services-hero-text-about">
              Browse our hair and grooming services. We provide high-quality styling and care for all our clients.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container-fluid px-0 py-5 mt-4">
        {isLoading ? (
          <div className="services-loading-state text-center py-5">
            <Loader2 className="animate-spin text-red mb-3" size={48} />
            <p className="uppercase fw-black medium letter-spacing-2">Loading Services...</p>
          </div>
        ) : error ? (
          <div className="services-error-box p-5 text-center">
            <X size={48} className="text-red mb-3" />
            <h3 className="fw-black uppercase display-6">Something went wrong</h3>
            <p className="lead text-muted">{error}</p>
            <button onClick={() => window.location.reload()} className="btn btn-premium btn-premium-primary mt-3">
              TRY AGAIN
            </button>
          </div>
        ) : (
          <div className="services-content-main px-md-5">
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="row g-5 mx-0"
            >
              {/* Men's Services Column */}
              <div className="col-lg-6">
                <div className="services-cat-header-about">
                  <span className="about-section-tag">FOR MEN</span>
                  <h2 className="display-4 fw-black text-dark mb-3">MEN'S SERVICES</h2>
                  <p className="lead text-muted mb-4 font-weight-medium">
                    Technical barbering, beard grooming, and premium skincare.
                  </p>
                </div>

                <div className="services-menu-list">
                  {menServices.map((service) => (
                    <motion.div 
                      key={service.id} 
                      variants={itemVariants}
                      className="services-menu-item"
                    >
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <h4 className="service-name-about">{service.name}</h4>
                        <div className="service-line-connector"></div>
                        <span className="service-price-about">₹{service.price}</span>
                      </div>
                      <div className="service-meta-about">
                        <span><Clock size={14} className="me-2 text-red" /> {service.duration} MINS</span>
                        {service.branch === 'Both' && <span className="unisex-tag-about">UNISEX</span>}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Women's Services Column */}
              <div className="col-lg-6">
                <div className="services-cat-header-about">
                  <span className="about-section-tag">FOR HER</span>
                  <h2 className="display-4 fw-black text-dark mb-3">WOMEN'S SERVICES</h2>
                  <p className="lead text-muted mb-4 font-weight-medium">
                    Master styling, technical coloring, and advanced hair therapy.
                  </p>
                </div>

                <div className="services-menu-list">
                  {womenServices.map((service) => (
                    <motion.div 
                      key={service.id} 
                      variants={itemVariants}
                      className="services-menu-item"
                    >
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <h4 className="service-name-about">{service.name}</h4>
                        <div className="service-line-connector"></div>
                        <span className="service-price-about">₹{service.price}</span>
                      </div>
                      <div className="service-meta-about">
                        <span><Clock size={14} className="me-2 text-red" /> {service.duration} MINS</span>
                        {service.branch === 'Both' && <span className="unisex-tag-about">UNISEX</span>}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Quality Standard Section */}
            <div className="mt-5 pt-5 text-center border-top border-dark border-opacity-10">
              <div className="row g-4 justify-content-center">
                <div className="col-md-4">
                  <div className="service-value-mini">
                    <ShieldCheck size={24} className="text-red mb-2" />
                    <h5 className="fw-black uppercase x-small">CLEAN & SAFE</h5>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="service-value-mini">
                    <Star size={24} className="text-red mb-2" />
                    <h5 className="fw-black uppercase x-small">EXPERT STYLISTS</h5>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="service-value-mini">
                    <Scissors size={24} className="text-red mb-2" />
                    <h5 className="fw-black uppercase x-small">BEST TOOLS</h5>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="text-center mt-5 pt-4">
              <a href="/booking" className="btn btn-premium btn-premium-primary px-5 py-3">
                BOOK NOW
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
