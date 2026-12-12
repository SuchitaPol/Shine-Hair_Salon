import React from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { useSalonStore } from '../../store';
import { AdMediaRenderer } from '../../components/common/AdMediaRenderer';
import { AutoTranslate } from '../../components/common/AutoTranslate';
import { useTranslation } from 'react-i18next';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { getGalleryPhotosApi } from '../../api/appointmentApi';
import { API_BASE_URL } from '../../api/axiosConfig';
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
  const { t } = useTranslation();
  const { ads, services, fetchAds, regularHours, fetchRegularHours } = useSalonStore();
  
  const [currentAdIdx, setCurrentAdIdx] = React.useState(0);
  const [galleryPhotos, setGalleryPhotos] = React.useState([]);
  const navigate = useNavigate();

  React.useEffect(() => {
    if (ads.length === 0) fetchAds();
    if (!regularHours) fetchRegularHours();
    getGalleryPhotosApi()
      .then(setGalleryPhotos)
      .catch(err => console.error("Gallery fetch failed:", err));
  }, [ads.length, regularHours, fetchAds, fetchRegularHours]);

  const activeAds = React.useMemo(() => {
    return ads
      .filter(ad => ad.active && (!ad.expiryDate || new Date(ad.expiryDate) > new Date()))
      .sort((a, b) => {
        const order = { 'IMAGE': 1, 'YOUTUBE': 2, 'INSTAGRAM': 3 };
        return order[a.type] - order[b.type];
      });
  }, [ads]);

  // Carousel Logic
  React.useEffect(() => {
    if (activeAds.length <= 1) return;

    const currentAd = activeAds[currentAdIdx];
    let duration = 3000; 
    
    if (currentAd?.type === 'YOUTUBE' || currentAd?.type === 'INSTAGRAM') {
      duration = 60000; 
    }

    const timer = setTimeout(() => {
      setCurrentAdIdx((prev) => (prev + 1) % activeAds.length);
    }, duration);

    return () => clearTimeout(timer);
  }, [activeAds, currentAdIdx]);

  const formatTime = (timeString) => {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    let h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h.toString().padStart(2, '0')}:${minutes} ${ampm}`;
  };

  const getBranchScheduleTime = React.useCallback((branchName) => {
    if (!regularHours || !regularHours[branchName] || regularHours[branchName].length === 0) return "Closed";

    return regularHours[branchName]
      .map(shift => `${formatTime(shift.startTime)} - ${formatTime(shift.endTime)}`)
      .join(', ');
  }, [regularHours]);

  const studios = React.useMemo(() => [
    {
      id: 'Men',
      name: t('home.menStudio'),
      desc: t('home.menDesc'),
      time: getBranchScheduleTime('Men'),
      location: t('home.menLoc'),
      img: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: 'Women',
      name: t('home.womenStudio'),
      desc: t('home.womenDesc'),
      time: getBranchScheduleTime('Women'),
      location: t('home.womenLoc'),
      img: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800"
    }
  ], [t, getBranchScheduleTime]);

  const handleSelectStudio = (branchId) => {
    navigate('/booking', { state: { selectedBranch: branchId } });
  };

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
                <span className="home-hero-badge">{t('home.heroBadge')}</span>
                <h1 className="home-hero-title">
                  {t('home.heroTitlePart1')} <br />
                  <span className="home-text-gradient">{t('home.heroTitlePart2')}</span>
                </h1>
                <p className="home-hero-lead">
                  {t('home.heroLead')}
                </p>
                <div className="d-flex gap-3 mt-4">
                  <Link to="/booking" className="btn btn-premium btn-premium-primary text-decoration-none">
                    {t('common.bookNow')}
                  </Link>
                  <Link to="/services" className="btn btn-premium btn-premium-secondary text-decoration-none">
                    {t('home.viewServices')}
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
                <h5 className="h6 mb-0 font-weight-bold">{t('home.trustClean')}</h5>
              </div>
            </div>
            <div className="col-md-3">
              <div className="d-flex flex-column align-items-center">
                <Star size={28} className="text-red mb-2" />
                <h5 className="h6 mb-0 font-weight-bold">{t('home.trustExperts')}</h5>
              </div>
            </div>
            <div className="col-md-3">
              <div className="d-flex flex-column align-items-center">
                <Sparkles size={28} className="text-red mb-2" />
                <h5 className="h6 mb-0 font-weight-bold">{t('home.trustProducts')}</h5>
              </div>
            </div>
            <div className="col-md-3">
              <div className="d-flex flex-column align-items-center">
                <Clock size={28} className="text-red mb-2" />
                <h5 className="h6 mb-0 font-weight-bold">{t('home.trustOnTime')}</h5>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Promotions Section */}
      {activeAds.length > 0 && (
        <section className="home-ads-section py-5 bg-light overflow-hidden">
          <div className="container-fluid px-md-5">
            <div className="text-center mb-5">
              <span className="home-section-tag">{t('home.adsTag')}</span>
              <h2 className="h2 font-weight-black uppercase">{t('home.adsTitle')}</h2>
            </div>
            {activeAds.length > 2 ? (
              <div className="home-ads-carousel">
                <motion.div 
                  key={activeAds[currentAdIdx].id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="home-ad-banner-wrapper w-100"
                >
                  <div className="home-ad-banner premium-contained-ad position-relative">
                    <AdMediaRenderer ad={activeAds[currentAdIdx]} className="full-width-media" />
                    {activeAds[currentAdIdx].type === 'IMAGE' && (
                      <div className="home-ad-overlay p-4 p-md-5 d-flex flex-column justify-content-end">
                        <div className="container-fluid">
                           <motion.div
                             initial={{ y: 20, opacity: 0 }}
                             animate={{ y: 0, opacity: 1 }}
                             transition={{ delay: 0.3 }}
                           >
                             <h3 className="h1 fw-black text-white mb-2 uppercase display-4">{activeAds[currentAdIdx].title}</h3>
                             <p className="text-white-50 mb-0 h5 fw-bold">{activeAds[currentAdIdx].description}</p>
                           </motion.div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Carousel Indicators */}
                  <div className="carousel-indicators-overlay">
                    <div className="d-flex justify-content-center gap-2">
                      {activeAds.map((_, i) => (
                        <button 
                          key={i} 
                          onClick={() => setCurrentAdIdx(i)}
                          className={`carousel-dot ${i === currentAdIdx ? 'active' : ''}`}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              </div>
            ) : (
              <div className="row g-4 justify-content-center">
                {activeAds.map((ad, idx) => (
                  <div 
                    key={ad.id} 
                    className={activeAds.length === 1 ? 'col-12' : 'col-md-6'}
                  >
                    <motion.div 
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                    >
                      <div className="home-ad-banner premium-contained-ad position-relative">
                        <AdMediaRenderer ad={ad} className="full-width-media" />
                        {ad.type === 'IMAGE' && (
                          <div className="home-ad-overlay p-4 p-md-5 d-flex flex-column justify-content-end">
                             <div className="container-fluid">
                               <h3 className="h1 fw-black text-white mb-2 uppercase display-4">{ad.title}</h3>
                               <p className="text-white-50 mb-0 h5 fw-bold">{ad.description}</p>
                             </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Our Studios Section */}
      <section className="home-branches-section bg-white border-bottom shadow-sm">
        <div className="container-fluid px-md-5">
          <div className="text-center mb-4">
            <span className="home-section-tag">{t('home.locationsTag')}</span>
            <h2 className="h2 font-weight-black uppercase letter-spacing-1">{t('home.locationsTitle')}</h2>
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
                        <span>{t('common.days.mon')} - {t('common.days.sun')} | {studio.time}</span>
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
                      {studio.id === 'Men' ? t('home.bookMen') : t('home.bookWomen')}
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
            <span className="home-section-tag">{t('home.servicesTag')}</span>
            <h2 className="h1 font-weight-black">{t('home.servicesTitle')}</h2>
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
                  <span className="home-service-category">
                    {service.branch === 'Both' 
                      ? t('common.unisex') 
                      : service.branch === 'Men' 
                        ? t('common.men') 
                        : service.branch === 'Women' 
                          ? t('common.women') 
                          : service.branch}
                  </span>
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h3 className="home-service-name mb-0">
                      <AutoTranslate text={service.name} i18nKey={`services.items.${service.name}`} />
                    </h3>
                    <div className="text-red"><Scissors size={20} /></div>
                  </div>
                  <p className="home-service-short-desc mb-3">
                    <AutoTranslate 
                      text={service.description || "Premium styling and care for a perfect professional look."} 
                      i18nKey={`services.descriptions.${service.name}`} 
                    />
                  </p>
                  <div className="home-service-meta">
                    <span className="home-service-price">₹{service.price}</span>
                    <Link to="/booking" className="home-service-footer text-decoration-none">
                      {t('common.bookNow')} <ArrowRight size={18} />
                    </Link>
                  </div>
                </motion.div>
              </div>
            ))}
          </motion.div>

          <div className="text-center mt-4">
            <Link to="/services" className="btn btn-premium btn-premium-secondary text-decoration-none">
              {t('home.seeAllServices')}
            </Link>
          </div>
        </div>
      </section>

      {/* Showcase Grid */}
      <section className="home-gallery-section py-5 bg-white">
        <div className="container-fluid px-md-5">
          <div className="text-center mb-5">
            <span className="home-section-tag">{t('home.galleryTag')}</span>
            <h2 className="h1 mb-0 font-weight-black">{t('home.galleryTitle')}</h2>
          </div>

          <div className="row g-4 justify-content-center">
            {/* Static Showcase Photos */}
            <div className="col-lg-3 col-md-4 col-sm-6">
              <div className="home-gallery-item rounded-4 overflow-hidden shadow-sm h-100">
                <div className="home-gallery-image-container">
                  <img src="/hair-style.png" alt="Hair Styling" className="w-100 h-100 d-block object-cover" />
                </div>
                <div className="home-gallery-overlay">
                  <h4 className="home-gallery-title">{t('home.galleryHaircuts')}</h4>
                  <span className="home-gallery-tag">{t('home.galleryBestStyle')}</span>
                </div>
              </div>
            </div>
            <div className="col-lg-3 col-md-4 col-sm-6">
              <div className="home-gallery-item rounded-4 overflow-hidden shadow-sm h-100">
                <div className="home-gallery-image-container">
                  <img src="/skincare.png" alt="Skincare" className="w-100 h-100 d-block object-cover" />
                </div>
                <div className="home-gallery-overlay">
                  <h4 className="home-gallery-title">{t('home.gallerySkincare')}</h4>
                  <span className="home-gallery-tag">{t('home.galleryTopQuality')}</span>
                </div>
              </div>
            </div>
            <div className="col-lg-3 col-md-4 col-sm-6">
              <div className="home-gallery-item rounded-4 overflow-hidden shadow-sm h-100">
                <div className="home-gallery-image-container">
                  <img src="/hero.png" alt="Interior" className="w-100 h-100 d-block object-cover" />
                </div>
                <div className="home-gallery-overlay">
                  <h4 className="home-gallery-title">{t('home.gallerySalon')}</h4>
                  <span className="home-gallery-tag">{t('home.galleryBestSpace')}</span>
                </div>
              </div>
            </div>
            <div className="col-lg-3 col-md-4 col-sm-6">
              <div className="home-gallery-item rounded-4 overflow-hidden shadow-sm h-100">
                <div className="home-gallery-image-container">
                  <img src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=800" alt="Grooming" className="w-100 h-100 d-block object-cover" />
                </div>
                <div className="home-gallery-overlay">
                  <h4 className="home-gallery-title">{t('home.galleryModernLook')}</h4>
                  <span className="home-gallery-tag">{t('home.galleryBeardStyle')}</span>
                </div>
              </div>
            </div>

            {/* Dynamic Service Result Photos */}
            {galleryPhotos.map((photo, idx) => (
              <div key={`dynamic-${idx}`} className="col-lg-3 col-md-4 col-sm-6">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: idx * 0.05 }}
                  viewport={{ once: true }}
                  className="home-gallery-item dynamic-gallery-item rounded-4 overflow-hidden shadow-sm border h-100"
                >
                  <div className="home-gallery-image-container">
                    <img 
                      src={`${API_BASE_URL}${photo}`} 
                      alt={`Service Result ${idx + 1}`} 
                      className="w-100 h-100 d-block cursor-pointer transition-all object-cover"
                      onClick={() => window.open(`${API_BASE_URL}${photo}`, '_blank')}
                    />
                  </div>
                  <div className="home-gallery-overlay">
                    <h4 className="home-gallery-title small uppercase">{t('home.galleryResult') || 'Real Results'}</h4>
                    <span className="home-gallery-tag x-small">{t('home.galleryServiceSuccess') || 'Verified Service'}</span>
                  </div>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-4 bg-neutral">
        <div className="container-fluid px-md-5">
          <div className="card-premium text-center py-4 border-0 bg-white shadow-lg">
            <h2 className="h1 mb-3 font-weight-black">{t('home.ctaTitle')}</h2>
            <p className="text-muted mb-4 max-width-600 mx-auto font-weight-medium">
              {t('home.ctaLead')}
            </p>
            <Link to="/booking" className="btn btn-premium btn-premium-primary text-decoration-none px-5">
              {t('home.ctaButton')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
