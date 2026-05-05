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
  const { ads, services, fetchAds, schedules, fetchSchedules } = useSalonStore();
  const activeAds = ads.filter(ad => ad.active);
  const navigate = useNavigate();

  const handleSelectStudio = (branchId) => {
    navigate('/booking', { state: { selectedBranch: branchId } });
  };

  const [studios, setStudios] = React.useState([
    {
      id: 'Men',
      name: "MEN'S STUDIO",
      desc: "HAIRCUTS • SKINCARE",
      time: "09:00 AM - 12:00 PM, 05:00 PM - 08:00 PM",
      location: "DOWNTOWN ELITE DISTRICT",
      img: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: 'Women',
      name: "WOMEN'S STUDIO",
      desc: "HAIR STYLING • COLORING",
      time: "01:00 PM - 04:00 PM",
      location: "ROYAL PLAZA LUXURY WING",
      img: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800"
    }
  ]);

  const getBranchScheduleTime = React.useCallback((branchName) => {
    const branchSchedules = schedules.filter(s => s.branchName === branchName && !s.isClosed);
    if (branchSchedules.length === 0) return "Closed";

    // Just take the first day's shifts for summary display
    const firstDayShifts = branchSchedules[0].shifts;
    if (firstDayShifts.length === 0) return "Closed";

    // Format to 12h AM/PM
    const formatTime = (timeStr) => {
      let [h, m] = timeStr.split(':');
      h = parseInt(h);
      const ampm = h >= 12 ? 'PM' : 'AM';
      h = h % 12;
      h = h ? h : 12; // the hour '0' should be '12'
      return `${h.toString().padStart(2, '0')}:${m} ${ampm}`;
    };

    // Join all shifts with commas
    return firstDayShifts
      .map(shift => `${formatTime(shift.startTime)} - ${formatTime(shift.endTime)}`)
      .join(', ');
  }, [schedules]);

  React.useEffect(() => {
    fetchAds();
    fetchSchedules();
  }, [fetchAds, fetchSchedules]);

  React.useEffect(() => {
    if (schedules.length > 0) {
      setStudios(prev => prev.map(studio => ({
        ...studio,
        time: getBranchScheduleTime(studio.id)
      })));
    }
  }, [schedules, getBranchScheduleTime]);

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
      {/* Hero Section */}
      <section className="home-hero-section">
        <div className="container-fluid px-md-5 h-100 d-flex align-items-center">
          <div className="row w-100 align-items-center">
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
      <section className="py-4 bg-white border-bottom shadow-sm">
        <div className="container-fluid px-md-5">
          <div className="row g-4 text-center">
            <div className="col-md-3">
              <div className="d-flex flex-column align-items-center">
                <ShieldCheck size={28} className="text-red mb-2" />
                <h5 className="h6 mb-0 font-weight-bold">CLEAN & SAFE</h5>
              </div>
            </div>
            <div className="col-md-3">
              <div className="d-flex flex-column align-items-center">
                <Star size={28} className="text-red mb-2" />
                <h5 className="h6 mb-0 font-weight-bold">EXPERT STYLISTS</h5>
              </div>
            </div>
            <div className="col-md-3">
              <div className="d-flex flex-column align-items-center">
                <Sparkles size={28} className="text-red mb-2" />
                <h5 className="h6 mb-0 font-weight-bold">BEST PRODUCTS</h5>
              </div>
            </div>
            <div className="col-md-3">
              <div className="d-flex flex-column align-items-center">
                <Clock size={28} className="text-red mb-2" />
                <h5 className="h6 mb-0 font-weight-bold">ON TIME</h5>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Promotions Section */}
      {activeAds.length > 0 && (
        <section className="home-ads-section py-5 bg-light">
          <div className="container-fluid px-md-5">
            <div className="text-center mb-5">
              <span className="home-section-tag">SPECIAL OFFERS</span>
              <h2 className="h2 font-weight-black uppercase">CURRENT PROMOTIONS</h2>
            </div>
            <div className={`row g-4 justify-content-center ${activeAds.length > 1 ? 'flex-nowrap overflow-auto pb-4 hide-scrollbar' : ''}`}>
              {activeAds.map((ad, idx) => (
                <div 
                  key={ad.id} 
                  className={activeAds.length === 1 ? 'col-12' : 'col-auto'}
                  style={activeAds.length > 1 ? { flex: `0 0 ${Math.max(30, 100 / activeAds.length)}%`, minWidth: '350px' } : {}}
                >
                  <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="home-ad-banner shadow-lg rounded-4 overflow-hidden position-relative"
                    style={activeAds.length === 1 ? { width: '96%', margin: '0 auto' } : {}}
                  >
                    {ad.imageUrl ? (
                      <img 
                        src={`http://localhost:8080${ad.imageUrl}`} 
                        alt={ad.title} 
                        className="w-100 h-100 object-fit-cover" 
                        style={{ minHeight: '350px' }} 
                      />
                    ) : (
                      <div className="bg-primary-light p-5 text-center d-flex flex-column justify-content-center align-items-center" style={{ minHeight: '350px' }}>
                        <Zap size={48} className="text-primary mb-3" />
                        <h3 className="h3 fw-black text-primary mb-2 uppercase">{ad.title}</h3>
                        <p className="lead text-dark mb-0 fw-bold">{ad.description}</p>
                      </div>
                    )}
                    <div className="home-ad-overlay p-4 d-flex flex-column justify-content-end">
                       <h3 className="h4 fw-black text-white mb-1 uppercase">{ad.title}</h3>
                       <p className="text-white-50 mb-0 small fw-bold">{ad.description}</p>
                    </div>
                  </motion.div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Our Studios Section - Repositioned and Updated */}
      <section className="home-branches-section bg-white border-bottom shadow-sm">
        <div className="container-fluid px-md-5">
          <div className="text-center mb-4">
            <span className="home-section-tag">WHERE WE ARE</span>
            <h2 className="h2 font-weight-black uppercase letter-spacing-1">OUR SALON LOCATIONS</h2>
          </div>

          <div className="row g-4 justify-content-center">
            {studios.map((studio) => (
              <div key={studio.id} className="col-lg-6">
                <motion.div
                  whileHover={{ y: -8 }}
                  className="home-branch-card shadow-sm h-100"
                >
                  <div className="home-branch-image" style={{ height: '260px' }}>
                    <img src={studio.img} alt={studio.name} />
                  </div>
                  <div className="home-branch-content p-4 text-center">
                    <h3 className="h4 fw-black mb-2 uppercase">{studio.name}</h3>
                    <p className="text-muted small mb-2 fw-bold letter-spacing-1">{studio.desc}</p>
                    <div className="d-flex flex-column gap-1 align-items-center mb-3">
                      <div className="home-info-item text-dark small fw-black mb-0">
                        <Clock size={16} className="text-primary" />
                        <span>MON - SUN | {studio.time}</span>
                      </div>
                      <div className="home-info-item text-muted small fw-bold mb-0">
                        <MapPin size={14} className="text-primary" />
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
        <div className="container-fluid px-md-5">
          <div className="text-center mb-4">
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
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h3 className="home-service-name mb-0">{service.name}</h3>
                    <div className="text-red"><Scissors size={20} /></div>
                  </div>
                  <p className="home-service-short-desc mb-3">High-quality {service.name.toLowerCase()} for a great look.</p>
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

          <div className="text-center mt-4">
            <Link to="/services" className="btn btn-premium btn-premium-secondary text-decoration-none">
              SEE ALL SERVICES
            </Link>
          </div>
        </div>
      </section>

      {/* Showcase Grid */}
      <section className="home-gallery-section">
        <div className="container-fluid px-md-5">
          <div className="row align-items-end mb-4">
            <div className="col-lg-12">
              <span className="home-section-tag">GALLERY</span>
              <h2 className="h1 mb-0 font-weight-black">OUR WORK</h2>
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
              <img src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=800" alt="Grooming" />
              <div className="home-gallery-overlay">
                <h4 className="home-gallery-title">MODERN LOOK</h4>
                <span className="home-gallery-tag">BEARD STYLE</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-4 bg-neutral">
        <div className="container-fluid px-md-5">
          <div className="card-premium text-center py-4 border-0 bg-white shadow-lg">
            <h2 className="h1 mb-3 font-weight-black">READY FOR A NEW LOOK?</h2>
            <p className="text-muted mb-4 max-width-600 mx-auto font-weight-medium">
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
