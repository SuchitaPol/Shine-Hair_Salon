import React from 'react';
import { Link } from 'react-router';
import { useSalonStore } from '../../store';
import { 
  ArrowRight, 
  Clock, 
  CheckCircle2, 
  Phone,
  Sparkles
} from 'lucide-react';
import '../../styles/pages/customer/Home.css';

export const Home = () => {
  const { ads, services, fetchAds, setServices } = useSalonStore();
  const [loading, setLoading] = React.useState(services.length === 0);
  const activeAds = ads.filter(ad => ad.active);

  React.useEffect(() => {
    fetchAds();
  }, [fetchAds]);

  React.useEffect(() => {
    if (services.length > 0) {
      setLoading(false);
    } else {
      // Small timeout to check if data arrives from global fetch
      const timer = setTimeout(() => {
        if (services.length === 0) setLoading(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [services]);

  return (
    <div className="home-page-wrapper">
      {/* Active Advertisements Banner */}
      {activeAds.length > 0 && (
        <div className="home-ad-banner">
          <div className="home-ad-ticker">
            <div className="home-ad-content">
              {[...Array(3)].map((_, i) => (
                <React.Fragment key={`group-${i}`}>
                  {activeAds.map((ad, index) => (
                    <React.Fragment key={`${i}-${ad.id || index}`}>
                      <div className="home-ad-item">
                        <Sparkles size={14} className="home-accent-text" />
                        <p className="home-ad-text"><strong>{ad.title}:</strong> {ad.description}</p>
                      </div>
                      <div className="home-ad-separator"></div>
                    </React.Fragment>
                  ))}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="home-hero-section">
        <div className="home-hero-image-container">
          <img 
            src="https://images.pexels.com/photos/853427/pexels-photo-853427.jpeg?auto=compress&cs=tinysrgb&w=1920" 
            alt="Professional Salon Experience" 
            className="home-hero-main-img"
          />
          <div className="home-hero-overlay"></div>
        </div>
        
        <div className="container home-hero-content">
          <div className="row align-items-center">
            <div className="col-lg-8">
              <div className="home-hero-vignette">
                <div className="home-hero-badge">Premium Unisex Salon • Est. 2024</div>
                <h1 className="home-hero-title">
                  Artistry In <br />
                  <span className="home-text-outline">Every</span> <br />
                  <span className="home-text-gradient">Detail</span>
                </h1>
                <p className="home-hero-lead">
                  Discover a sanctuary of style and sophistication. Our master stylists provide world-class grooming, coloring, and precision cutting for both men and women.
                </p>
                <div className="home-hero-cta-group">
                  <Link to="/booking" className="btn home-btn-primary">
                    Book Now
                  </Link>
                  <Link to="/services" className="btn home-btn-outline">
                    View Services <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Branches Section */}
      <section className="home-branches-section">
        <div className="container py-5">
          <div className="text-center mb-5">
            <span className="home-section-tag">Our Branches</span>
            <h2 className="display-5 fw-bold">Choose Your Experience</h2>
            <p className="text-muted mx-auto mt-3" style={{ maxWidth: '600px' }}>
              We've created specialized spaces designed to cater to the unique needs of our clientele.
            </p>
          </div>

          <div className="row g-4 mt-2">
            {/* Men's Branch */}
            <div className="col-md-6">
              <div className="home-branch-card">
                <div className="home-branch-image">
                  <img 
                    src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800" 
                    alt="Man Saloon" 
                  />
                  <div className="home-branch-overlay"></div>
                </div>
                <div className="home-branch-content">
                  <h3 className="home-branch-name">Man Saloon</h3>
                  <p className="home-branch-desc">Classic barbering meets modern styling in an atmosphere of sophistication.</p>
                  <div className="home-branch-info">
                    <div className="home-info-item">
                      <Clock size={18} />
                      <span>9:00 AM – 12:00 PM, 5:00 PM – 8:00 PM</span>
                    </div>
                    <div className="home-info-item">
                      <CheckCircle2 size={18} />
                      <span>Grooming, Cuts & Shaves</span>
                    </div>
                  </div>
                  <Link to="/booking" className="btn home-btn-secondary w-100 mt-4">
                    Book Men's Service
                  </Link>
                </div>
              </div>
            </div>

            {/* Women's Branch */}
            <div className="col-md-6">
              <div className="home-branch-card">
                <div className="home-branch-image">
                  <img 
                    src="https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&q=80&w=800" 
                    alt="Women Saloon" 
                  />
                  <div className="home-branch-overlay"></div>
                </div>
                <div className="home-branch-content">
                  <h3 className="home-branch-name">Women Saloon</h3>
                  <p className="home-branch-desc">Expert coloring, styling, and treatments designed to celebrate your elegance.</p>
                  <div className="home-branch-info">
                    <div className="home-info-item">
                      <Clock size={18} />
                      <span>1:00 PM - 4:00 PM</span>
                    </div>
                    <div className="home-info-item">
                      <CheckCircle2 size={18} />
                      <span>Coloring, Spa & Styling</span>
                    </div>
                  </div>
                  <Link to="/booking" className="btn home-btn-secondary w-100 mt-4">
                    Book Women's Service
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Services */}
      <section className="home-featured-services">
        <div className="container py-5">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-5 gap-3">
            <div>
              <span className="home-section-tag">Popular Choices</span>
              <h2 className="display-5 fw-bold mb-0">Our Signature Services</h2>
            </div>
            <Link to="/services" className="btn home-btn-outline-dark">
              Explore All Services
            </Link>
          </div>

          <div className="row g-4">
            {loading ? (
              /* Skeleton Loaders */
              [...Array(3)].map((_, i) => (
                <div key={i} className="col-lg-4">
                  <div className="home-service-card-skeleton">
                    <div className="home-skeleton-line title"></div>
                    <div className="home-skeleton-line text"></div>
                    <div className="home-skeleton-line text short"></div>
                    <div className="home-skeleton-line footer"></div>
                  </div>
                </div>
              ))
            ) : services.length > 0 ? (
              services.slice(0, 3).map(service => (
                <div key={service.id} className="col-lg-4">
                  <div className="home-service-card">
                    <div className="home-service-header">
                      <span className="home-service-category">{service.branch === 'Both' ? 'Unisex' : service.branch}</span>
                      <h3 className="home-service-name">{service.name}</h3>
                    </div>
                    <div className="home-service-body">
                      <p className="home-service-short-desc">Tailored treatment using our premium {service.branch.toLowerCase()} collection.</p>
                      <div className="home-service-meta">
                        <span className="home-service-duration"><Clock size={16} /> {service.duration}</span>
                        <span className="home-service-price">₹{service.price}</span>
                      </div>
                    </div>
                    <Link to="/booking" className="home-service-footer">
                      Book Now <ArrowRight size={18} />
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-12 text-center py-5">
                <div className="p-5 bg-white rounded-4 border">
                  <p className="text-muted mb-0">Our services list is currently being updated. Visit us to explore more.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="home-gallery-section">
        <div className="container py-5">
          <div className="text-center mb-5">
            <span className="home-section-tag">Visual Portfolio</span>
            <h2 className="display-5 fw-bold">Artistry in Motion</h2>
            <p className="text-muted mx-auto mt-3" style={{ maxWidth: '600px' }}>
              A glimpse into the transformations we create every day. Precision, passion, and perfection in every style.
            </p>
          </div>

          <div className="home-gallery-grid">
            <div className="home-gallery-item">
              <img src="https://images.pexels.com/photos/3993444/pexels-photo-3993444.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Bridal Styling" />
              <div className="home-gallery-overlay">
                <span className="home-gallery-tag">Bridal</span>
                <h4 className="home-gallery-title">Bridal Styling</h4>
              </div>
            </div>
            <div className="home-gallery-item">
              <img src="https://images.pexels.com/photos/1813272/pexels-photo-1813272.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Modern Fade" />
              <div className="home-gallery-overlay">
                <span className="home-gallery-tag">Men</span>
                <h4 className="home-gallery-title">Modern Fade</h4>
              </div>
            </div>
            <div className="home-gallery-item">
              <img src="https://images.pexels.com/photos/3319333/pexels-photo-3319333.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Signature Color" />
              <div className="home-gallery-overlay">
                <span className="home-gallery-tag">Color</span>
                <h4 className="home-gallery-title">Signature Color</h4>
              </div>
            </div>
            <div className="home-gallery-item">
              <img src="https://images.pexels.com/photos/3740467/pexels-photo-3740467.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Hair Spa" />
              <div className="home-gallery-overlay">
                <span className="home-gallery-tag">Treatment</span>
                <h4 className="home-gallery-title">Luxury Hair Spa</h4>
              </div>
            </div>
            <div className="home-gallery-item">
              <img src="https://images.pexels.com/photos/705255/pexels-photo-705255.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Classic Shave" />
              <div className="home-gallery-overlay">
                <span className="home-gallery-tag">Barber</span>
                <h4 className="home-gallery-title">Classic Shave</h4>
              </div>
            </div>
            <div className="home-gallery-item">
              <img src="https://images.pexels.com/photos/3065209/pexels-photo-3065209.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Global Styling" />
              <div className="home-gallery-overlay">
                <span className="home-gallery-tag">Style</span>
                <h4 className="home-gallery-title">Global Styling</h4>
              </div>
            </div>
          </div>
          
          <div className="text-center mt-5">
            <Link to="/booking" className="btn home-btn-primary btn-lg">
              Experience it Yourself
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
