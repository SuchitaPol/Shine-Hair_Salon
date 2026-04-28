import React from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { useSalonStore } from '../../store';
import { 
  Scissors, 
  MapPin, 
  Clock, 
  Phone, 
  Star, 
  ChevronRight, 
  ShieldCheck, 
  Sparkles,
  Zap,
  ArrowRight
} from 'lucide-react';
import '../../styles/pages/customer/Home.css';

export const Home = () => {
  const { ads, services, fetchAds } = useSalonStore();
  const activeAds = ads.filter(ad => ad.active);

  React.useEffect(() => {
    fetchAds();
  }, [fetchAds]);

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
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="home-page-wrapper">
      {/* Announcement Bar */}
      {activeAds.length > 0 && (
        <div className="home-ad-banner">
          <div className="container">
            <p className="home-ad-text">
              <span className="home-accent-text">{activeAds[0].title}:</span> {activeAds[0].description}
            </p>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="home-hero-section">
        <div className="container h-100 d-flex align-items-center">
          <div className="row w-100 align-items-center">
            <div className="col-lg-7">
              <motion.div 
                className="home-hero-content"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              >
                <span className="home-hero-badge">Bold Grooming • Defined Style</span>
                <h1 className="home-hero-title">
                  PRECISION <br />
                  <span className="home-text-gradient">MASTERED</span>
                </h1>
                <p className="home-hero-lead">
                  At GURUDEV, we define modern grooming. Our master stylists blend technical precision with artistic vision to deliver high-performance results for men and women.
                </p>
                <div className="d-flex gap-3 mt-4">
                  <Link to="/booking" className="btn btn-premium btn-premium-primary text-decoration-none">
                    Book Now
                  </Link>
                  <Link to="/services" className="btn btn-premium btn-premium-secondary text-decoration-none">
                    Our Services
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
        <div className="home-hero-image-container">
          <motion.img 
            src="/hero.png" 
            alt="Modern Salon Interior" 
            className="home-hero-main-img"
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.5 }}
          />
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-5 bg-white border-bottom shadow-sm">
        <div className="container">
          <div className="row g-4 text-center">
            <div className="col-md-3">
              <div className="d-flex flex-column align-items-center">
                <ShieldCheck size={32} className="text-red mb-3" />
                <h5 className="h6 mb-0 font-weight-bold">CLINICAL HYGIENE</h5>
              </div>
            </div>
            <div className="col-md-3">
              <div className="d-flex flex-column align-items-center">
                <Star size={32} className="text-red mb-3" />
                <h5 className="h6 mb-0 font-weight-bold">CERTIFIED MASTERS</h5>
              </div>
            </div>
            <div className="col-md-3">
              <div className="d-flex flex-column align-items-center">
                <Sparkles size={32} className="text-red mb-3" />
                <h5 className="h6 mb-0 font-weight-bold">ELITE PRODUCTS</h5>
              </div>
            </div>
            <div className="col-md-3">
              <div className="d-flex flex-column align-items-center">
                <Clock size={32} className="text-red mb-3" />
                <h5 className="h6 mb-0 font-weight-bold">ON-TIME PRECISION</h5>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Services */}
      <section className="home-featured-services">
        <div className="container">
          <div className="text-center mb-5">
            <span className="home-section-tag">SERVICES</span>
            <h2 className="h1 font-weight-black">ELITE SELECTION</h2>
          </div>
          
          <motion.div 
            className="row g-4"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {services.slice(0, 3).map((service) => (
              <div className="col-lg-4" key={service.id}>
                <motion.div className="home-service-card" variants={itemVariants}>
                  <span className="home-service-category">{service.branch === 'Both' ? 'Unisex' : service.branch}</span>
                  <div className="d-flex justify-content-between align-items-start mb-4">
                    <h3 className="home-service-name mb-0">{service.name}</h3>
                    <div className="text-red"><Scissors size={24} /></div>
                  </div>
                  <p className="home-service-short-desc">High-precision {service.name.toLowerCase()} tailored to your unique requirements.</p>
                  <div className="home-service-meta">
                    <span className="home-service-price">₹{service.price}</span>
                    <Link to="/booking" className="home-service-footer text-decoration-none">
                      BOOK SESSION <ArrowRight size={18} />
                    </Link>
                  </div>
                </motion.div>
              </div>
            ))}
          </motion.div>
          
          <div className="text-center mt-5">
            <Link to="/services" className="btn btn-premium btn-premium-secondary text-decoration-none">
              SEE ALL SERVICES
            </Link>
          </div>
        </div>
      </section>

      {/* Showcase Grid */}
      <section className="home-gallery-section">
        <div className="container">
          <div className="row align-items-end mb-5">
            <div className="col-lg-6">
              <span className="home-section-tag">PORTFOLIO</span>
              <h2 className="h1 mb-0 font-weight-black">DEFINING STYLE</h2>
            </div>
            <div className="col-lg-6 text-lg-end">
              <p className="text-muted mb-0">Follow the evolution @gurudevsalon</p>
            </div>
          </div>

          <div className="home-gallery-grid">
            <div className="home-gallery-item">
              <img src="/hair-style.png" alt="Hair Styling" />
              <div className="home-gallery-overlay">
                <h4 className="home-gallery-title">PRECISION CUTS</h4>
                <span className="home-gallery-tag">MASTER ARTISTRY</span>
              </div>
            </div>
            <div className="home-gallery-item">
              <img src="/skincare.png" alt="Skincare" />
              <div className="home-gallery-overlay">
                <h4 className="home-gallery-title">SKIN THERAPY</h4>
                <span className="home-gallery-tag">ELITE CARE</span>
              </div>
            </div>
            <div className="home-gallery-item">
              <img src="/hero.png" alt="Interior" />
              <div className="home-gallery-overlay">
                <h4 className="home-gallery-title">OUR STUDIO</h4>
                <span className="home-gallery-tag">LUXURY SPACE</span>
              </div>
            </div>
            <div className="home-gallery-item">
              <img src="https://images.unsplash.com/photo-1621605815841-aa88c82b0ad2?auto=format&fit=crop&q=80&w=800" alt="Grooming" />
              <div className="home-gallery-overlay">
                <h4 className="home-gallery-title">MODERN CLASSIC</h4>
                <span className="home-gallery-tag">BEARD DESIGN</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Locations Section */}
      <section className="home-branches-section">
        <div className="container">
          <div className="text-center mb-5">
            <span className="home-section-tag">LOCATIONS</span>
            <h2 className="h1 font-weight-black">ELITE STUDIOS</h2>
          </div>
          
          <div className="row g-5 justify-content-center">
            <div className="col-lg-5">
              <div className="home-branch-card">
                <div className="home-branch-image">
                  <img src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&q=80&w=800" alt="Downtown Branch" />
                </div>
                <div className="home-branch-content">
                  <h3 className="home-branch-name">DOWNTOWN ELITE</h3>
                  <div className="home-info-item">
                    <MapPin size={20} />
                    <span>78 High Street, Downtown District</span>
                  </div>
                  <div className="home-info-item">
                    <Clock size={20} />
                    <span>Mon - Sun | 09:00 - 20:00</span>
                  </div>
                  <div className="home-info-item">
                    <Phone size={20} />
                    <span>+91 98765 00001</span>
                  </div>
                  <Link to="/booking" className="btn btn-premium btn-premium-primary w-100 mt-4 text-decoration-none">
                    BOOK THIS STUDIO
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="home-branch-card">
                <div className="home-branch-image">
                  <img src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800" alt="Luxury Mall Branch" />
                </div>
                <div className="home-branch-content">
                  <h3 className="home-branch-name">ROYAL PLAZA ELITE</h3>
                  <div className="home-info-item">
                    <MapPin size={20} />
                    <span>Level 3, Royal Plaza Mall, North City</span>
                  </div>
                  <div className="home-info-item">
                    <Clock size={20} />
                    <span>Mon - Sun | 10:00 - 22:00</span>
                  </div>
                  <div className="home-info-item">
                    <Phone size={20} />
                    <span>+91 98765 00002</span>
                  </div>
                  <Link to="/booking" className="btn btn-premium btn-premium-primary w-100 mt-4 text-decoration-none">
                    BOOK THIS STUDIO
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-5 bg-neutral">
        <div className="container">
          <div className="card-premium text-center py-5 border-0 bg-white shadow-lg">
            <h2 className="h1 mb-4 font-weight-black">READY TO REDEFINE YOUR LOOK?</h2>
            <p className="text-muted mb-5 max-width-600 mx-auto font-weight-medium">
              Join our elite clientele. Experience the fusion of technical precision and modern style.
            </p>
            <Link to="/booking" className="btn btn-premium btn-premium-primary text-decoration-none px-5">
              BOOK YOUR SESSION
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
