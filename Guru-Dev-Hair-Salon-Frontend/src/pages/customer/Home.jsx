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
  const { ads, services } = useSalonStore();
  const [loading, setLoading] = React.useState(services.length === 0);
  const activeAds = ads.filter(ad => ad.active);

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
    <div className="home-container">
      {/* ... rest of code */}
      {/* Active Advertisements Banner */}
      {activeAds.length > 0 && (
        <div className="ad-banner">
          <div className="ad-ticker">
            <div className="ad-content">
              {[...Array(5)].map((_, i) => (
                <React.Fragment key={i}>
                  <div className="ad-item">
                    <Sparkles size={14} className="text-gold" />
                    <p className="ad-text"><strong>{activeAds[0].title}:</strong> {activeAds[0].description}</p>
                  </div>
                  <div className="ad-separator"></div>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-image-container">
          <img 
            src="https://images.pexels.com/photos/853427/pexels-photo-853427.jpeg?auto=compress&cs=tinysrgb&w=1920" 
            alt="Professional Salon Experience" 
            className="hero-main-img"
          />
          <div className="hero-overlay-refined"></div>
        </div>
        
        <div className="container hero-content-refined">
          <div className="row align-items-center">
            <div className="col-lg-8">
              <div className="hero-vignette">
                <div className="hero-badge-modern">Premium Unisex Salon • Est. 2024</div>
                <h1 className="hero-title-modern">
                  Artistry In <br />
                  <span className="text-outline">Every</span> <br />
                  <span className="text-primary-gradient">Detail</span>
                </h1>
                <p className="hero-lead-modern">
                  Discover a sanctuary of style and sophistication. Our master stylists provide world-class grooming, coloring, and precision cutting for both men and women.
                </p>
                <div className="hero-cta-group">
                  <Link to="/booking" className="btn btn-primary-modern">
                    Book Now
                  </Link>
                  <Link to="/services" className="btn btn-link-modern">
                    View Services <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="hero-scroll-indicator">
          <div className="mouse-wheel"></div>
        </div>
      </section>

      {/* Branches Section */}
      <section className="branches-section py-5 bg-cream">
        <div className="container py-5">
          <div className="text-center mb-5">
            <span className="section-tag mx-auto">Our Branches</span>
            <h2 className="display-5 fw-bold">Choose Your Experience</h2>
            <p className="text-muted mx-auto mt-3" style={{ maxWidth: '600px' }}>
              We've created specialized spaces designed to cater to the unique needs of our clientele.
            </p>
          </div>

          <div className="row g-4 mt-2">
            {/* Men's Branch */}
            <div className="col-md-6">
              <div className="branch-card branch-men">
                <div className="branch-card-image">
                  <img 
                    src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800" 
                    alt="Man Saloon" 
                  />
                  <div className="branch-overlay"></div>
                </div>
                <div className="branch-card-content">
                  <h3 className="branch-name">Man Saloon</h3>
                  <p className="branch-desc">Classic barbering meets modern styling in an atmosphere of sophistication.</p>
                  <div className="branch-info">
                    <div className="info-item">
                      <Clock size={18} />
                      <span>9:00 AM – 12:00 PM, 5:00 PM – 8:00 PM</span>
                    </div>
                    <div className="info-item">
                      <CheckCircle2 size={18} />
                      <span>Grooming, Cuts & Shaves</span>
                    </div>
                  </div>
                  <Link to="/booking" className="btn btn-gold w-100 mt-4 py-3 rounded-3 fw-bold">
                    Book Men's Service
                  </Link>
                </div>
              </div>
            </div>

            {/* Women's Branch */}
            <div className="col-md-6">
              <div className="branch-card branch-women">
                <div className="branch-card-image">
                  <img 
                    src="https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&q=80&w=800" 
                    alt="Women Saloon" 
                  />
                  <div className="branch-overlay"></div>
                </div>
                <div className="branch-card-content">
                  <h3 className="branch-name">Women Saloon</h3>
                  <p className="branch-desc">Expert coloring, styling, and treatments designed to celebrate your elegance.</p>
                  <div className="branch-info">
                    <div className="info-item">
                      <Clock size={18} />
                      <span>1:00 PM - 4:00 PM</span>
                    </div>
                    <div className="info-item">
                      <CheckCircle2 size={18} />
                      <span>Coloring, Spa & Styling</span>
                    </div>
                  </div>
                  <Link to="/booking" className="btn btn-gold w-100 mt-4 py-3 rounded-3 fw-bold">
                    Book Women's Service
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Services */}
      <section className="featured-services py-5 bg-light">
        <div className="container py-5">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-5 gap-3">
            <div>
              <span className="section-tag">Popular Choices</span>
              <h2 className="display-5 fw-bold mb-0">Our Signature Services</h2>
            </div>
            <Link to="/services" className="btn btn-outline-dark rounded-pill px-4 fw-bold">
              Explore All Services
            </Link>
          </div>

          <div className="row g-4">
            {loading ? (
              /* Skeleton Loaders */
              [...Array(3)].map((_, i) => (
                <div key={i} className="col-lg-4">
                  <div className="service-card-new skeleton-card">
                    <div className="skeleton-line title"></div>
                    <div className="skeleton-line text"></div>
                    <div className="skeleton-line text short"></div>
                    <div className="skeleton-line footer"></div>
                  </div>
                </div>
              ))
            ) : services.length > 0 ? (
              services.slice(0, 3).map(service => (
                <div key={service.id} className="col-lg-4">
                  <div className="service-card-new">
                    <div className="service-card-header">
                      <span className="service-category">{service.branch === 'Both' ? 'Unisex' : service.branch}</span>
                      <h3 className="service-name">{service.name}</h3>
                    </div>
                    <div className="service-card-body">
                      <p className="service-short-desc">Tailored treatment using our premium {service.branch.toLowerCase()} collection.</p>
                      <div className="service-meta">
                        <span className="service-duration"><Clock size={16} /> {service.duration}</span>
                        <span className="service-price">₹{service.price}</span>
                      </div>
                    </div>
                    <Link to="/booking" className="service-card-footer">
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
      <section className="gallery-section py-5">
        <div className="container py-5">
          <div className="text-center mb-5">
            <span className="section-tag mx-auto">Visual Portfolio</span>
            <h2 className="display-5 fw-bold">Artistry in Motion</h2>
            <p className="text-muted mx-auto mt-3" style={{ maxWidth: '600px' }}>
              A glimpse into the transformations we create every day. Precision, passion, and perfection in every style.
            </p>
          </div>

          <div className="gallery-grid">
            <div className="gallery-item">
              <img src="https://images.pexels.com/photos/3993444/pexels-photo-3993444.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Bridal Styling" />
              <div className="gallery-overlay">
                <span className="gallery-tag">Bridal</span>
                <h4 className="gallery-title">Bridal Styling</h4>
              </div>
            </div>
            <div className="gallery-item">
              <img src="https://images.pexels.com/photos/1813272/pexels-photo-1813272.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Modern Fade" />
              <div className="gallery-overlay">
                <span className="gallery-tag">Men</span>
                <h4 className="gallery-title">Modern Fade</h4>
              </div>
            </div>
            <div className="gallery-item">
              <img src="https://images.pexels.com/photos/3319333/pexels-photo-3319333.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Signature Color" />
              <div className="gallery-overlay">
                <span className="gallery-tag">Color</span>
                <h4 className="gallery-title">Signature Color</h4>
              </div>
            </div>
            <div className="gallery-item">
              <img src="https://images.pexels.com/photos/3740467/pexels-photo-3740467.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Hair Spa" />
              <div className="gallery-overlay">
                <span className="gallery-tag">Treatment</span>
                <h4 className="gallery-title">Luxury Hair Spa</h4>
              </div>
            </div>
            <div className="gallery-item">
              <img src="https://images.pexels.com/photos/705255/pexels-photo-705255.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Classic Shave" />
              <div className="gallery-overlay">
                <span className="gallery-tag">Barber</span>
                <h4 className="gallery-title">Classic Shave</h4>
              </div>
            </div>
            <div className="gallery-item">
              <img src="https://images.pexels.com/photos/3065209/pexels-photo-3065209.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Global Styling" />
              <div className="gallery-overlay">
                <span className="gallery-tag">Style</span>
                <h4 className="gallery-title">Global Styling</h4>
              </div>
            </div>
          </div>
          
          <div className="text-center mt-5">
            <Link to="/booking" className="btn btn-gold btn-lg rounded-pill px-5 fw-bold">
              Experience it Yourself
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
