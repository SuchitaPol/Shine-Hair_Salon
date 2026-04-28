import React from 'react';
import { Link, useNavigate } from 'react-router';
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
  const navigate = useNavigate();

  const [studios, setStudios] = React.useState([
    {
      id: 'Men',
      name: "MEN'S STUDIO",
      desc: "HAIRCUTS • SKINCARE",
      time: "09:00 - 20:00",
      location: "DOWNTOWN ELITE DISTRICT",
      img: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: 'Women',
      name: "WOMEN'S STUDIO",
      desc: "HAIR STYLING • COLORING",
      time: "10:00 - 22:00",
      location: "ROYAL PLAZA LUXURY WING",
      img: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800"
    }
  ]);

  const handleSelectStudio = (studioId) => {
    sessionStorage.setItem('booking_branch', studioId);
    // Clear other booking data to avoid conflicts
    sessionStorage.removeItem('booking_serviceIds');
    sessionStorage.removeItem('booking_employeeId');
    sessionStorage.removeItem('booking_timeSlot');
    navigate('/booking?step=2');
  };

  React.useEffect(() => {
    fetchAds();
    // This could be an API call in the future:
    // fetchStudios().then(data => setStudios(data));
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
      {/* Infinite Marquee Banner - Premium Light Theme */}
      <div className="home-marquee-light mb-0">
        <motion.div
          className="home-marquee-track"
          animate={{ x: [0, -1000] }}
          transition={{
            x: {
              repeat: Infinity,
              repeatType: "loop",
              duration: 30,
              ease: "linear",
            },
          }}
        >
          <div className="home-marquee-content">
            {[...Array(10)].map((_, i) => (
              <span key={i} className="home-marquee-item">
                {activeAds.length > 0 ? (
                  <>
                    <span className="fw-black">{activeAds[0].title}:</span> {activeAds[0].description} •
                  </>
                ) : (
                  "GURU-DEV SALON • BEST STYLE • EXPERT STYLISTS • QUALITY PRODUCTS • "
                )}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Hero Section */}
      <section className="home-hero-section">
        <div className="container h-100 d-flex align-items-start pt-4">
          <div className="row w-100 align-items-start mt-3">
            <div className="col-lg-7">
              <motion.div
                className="home-hero-content"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              >
                <span className="home-hero-badge">Great Haircuts • Expert Styling</span>
                <h1 className="home-hero-title">
                  GET YOUR <br />
                  <span className="home-text-gradient">BEST LOOK</span>
                </h1>
                <p className="home-hero-lead">
                  Welcome to GURUDEV Salon. Our expert stylists provide high-quality hair and grooming services for both men and women.
                </p>
                <div className="d-flex gap-3 mt-4">
                  <Link to="/booking" className="btn btn-premium btn-premium-primary text-decoration-none">
                    Book Now
                  </Link>
                  <Link to="/services" className="btn btn-premium btn-premium-secondary text-decoration-none">
                    View Services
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
                <h5 className="h6 mb-0 font-weight-bold">CLEAN & SAFE</h5>
              </div>
            </div>
            <div className="col-md-3">
              <div className="d-flex flex-column align-items-center">
                <Star size={32} className="text-red mb-3" />
                <h5 className="h6 mb-0 font-weight-bold">EXPERT STYLISTS</h5>
              </div>
            </div>
            <div className="col-md-3">
              <div className="d-flex flex-column align-items-center">
                <Sparkles size={32} className="text-red mb-3" />
                <h5 className="h6 mb-0 font-weight-bold">BEST PRODUCTS</h5>
              </div>
            </div>
            <div className="col-md-3">
              <div className="d-flex flex-column align-items-center">
                <Clock size={32} className="text-red mb-3" />
                <h5 className="h6 mb-0 font-weight-bold">ON TIME</h5>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Studios Section - Repositioned and Updated */}
      <section className="home-branches-section py-5 bg-white border-bottom shadow-sm">
        <div className="container-fluid px-md-5">
          <div className="text-center mb-5">
            <span className="home-section-tag">WHERE WE ARE</span>
            <h2 className="h2 font-weight-black uppercase letter-spacing-1">OUR SALON LOCATIONS</h2>
          </div>

          <div className="row g-4 justify-content-center">
            {studios.map((studio) => (
              <div key={studio.id} className="col-lg-6 col-xl-5">
                <motion.div
                  whileHover={{ y: -8 }}
                  className="home-branch-card shadow-sm h-100"
                >
                  <div className="home-branch-image" style={{ height: '260px' }}>
                    <img src={studio.img} alt={studio.name} />
                  </div>
                  <div className="home-branch-content p-4 text-center">
                    <h3 className="h4 fw-black mb-2 uppercase">{studio.name}</h3>
                    <p className="text-muted small mb-3 fw-bold letter-spacing-1">{studio.desc}</p>
                    <div className="d-flex flex-column gap-2 align-items-center mb-4">
                      <div className="home-info-item text-dark small fw-black">
                        <Clock size={18} className="text-primary" />
                        <span>MON - SUN | {studio.time}</span>
                      </div>
                      <div className="home-info-item text-muted small fw-bold">
                        <MapPin size={16} className="text-primary" />
                        <span>{studio.location}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleSelectStudio(studio.id)}
                      className="btn btn-premium btn-premium-primary w-100 py-3 uppercase fw-black letter-spacing-1"
                    >
                      BOOK {studio.id === 'Men' ? "MEN'S" : "WOMEN'S"} NOW
                    </button>
                  </div>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>



      {/* Featured Services */}
      <section className="home-featured-services">
        <div className="container">
          <div className="text-center mb-5">
            <span className="home-section-tag">SERVICES</span>
            <h2 className="h1 font-weight-black">OUR SERVICES</h2>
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
                  <p className="home-service-short-desc">High-quality {service.name.toLowerCase()} for a great look.</p>
                  <div className="home-service-meta">
                    <span className="home-service-price">₹{service.price}</span>
                    <Link to="/booking" className="home-service-footer text-decoration-none">
                      BOOK NOW <ArrowRight size={18} />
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
              <span className="home-section-tag">GALLERY</span>
              <h2 className="h1 mb-0 font-weight-black">OUR WORK</h2>
            </div>
            <div className="col-lg-6 text-lg-end">
              <p className="text-muted mb-0">Follow us @gurudevsalon</p>
            </div>
          </div>

          <div className="home-gallery-grid">
            <div className="home-gallery-item">
              <img src="/hair-style.png" alt="Hair Styling" />
              <div className="home-gallery-overlay">
                <h4 className="home-gallery-title">HAIRCUTS</h4>
                <span className="home-gallery-tag">BEST STYLE</span>
              </div>
            </div>
            <div className="home-gallery-item">
              <img src="/skincare.png" alt="Skincare" />
              <div className="home-gallery-overlay">
                <h4 className="home-gallery-title">SKIN CARE</h4>
                <span className="home-gallery-tag">TOP QUALITY</span>
              </div>
            </div>
            <div className="home-gallery-item">
              <img src="/hero.png" alt="Interior" />
              <div className="home-gallery-overlay">
                <h4 className="home-gallery-title">OUR SALON</h4>
                <span className="home-gallery-tag">BEST SPACE</span>
              </div>
            </div>
            <div className="home-gallery-item">
              <img src="https://images.unsplash.com/photo-1621605815841-aa88c82b0ad2?auto=format&fit=crop&q=80&w=800" alt="Grooming" />
              <div className="home-gallery-overlay">
                <h4 className="home-gallery-title">MODERN LOOK</h4>
                <span className="home-gallery-tag">BEARD STYLE</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-5 bg-neutral">
        <div className="container">
          <div className="card-premium text-center py-5 border-0 bg-white shadow-lg">
            <h2 className="h1 mb-4 font-weight-black">READY FOR A NEW LOOK?</h2>
            <p className="text-muted mb-5 max-width-600 mx-auto font-weight-medium">
              Book your appointment today and get the best hair care and styling.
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
