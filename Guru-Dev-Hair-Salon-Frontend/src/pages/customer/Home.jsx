import React from 'react';
import { Link } from 'react-router';
import { useSalonStore } from '../../store';
import { ArrowRight, Clock, MapPin, CheckCircle2 } from 'lucide-react';
import '../../styles/pages/customer/Home.css';

export const Home = () => {
  const { ads, services } = useSalonStore();
  const activeAds = ads.filter(ad => ad.active);

  return (
    <div className="d-flex flex-column">
      {/* Active Advertisements Banner */}
      {activeAds.length > 0 && (
        <div className="border-bottom ad-banner text-dark small fw-medium text-center">
          <div className="container py-3">
            <div className="d-flex flex-wrap align-items-center justify-content-center gap-3">
              <span className="d-inline-flex align-items-center justify-content-center rounded-circle text-white pulsate ad-info-circle me-2">
                !
              </span>
              <span><strong>{activeAds[0].title}:</strong> {activeAds[0].description}</span>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="position-relative bg-dark overflow-hidden">
        <div className="position-absolute top-0 start-0 w-100 h-100">
          <img 
            src="https://images.unsplash.com/photo-1600948836101-f9ffda59d250?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYWlyJTIwc2Fsb24lMjBpbnRlcmlvcnxlbnwxfHx8fDE3NzMyNzkzNjl8MA&ixlib=rb-4.1.0&q=80&w=1080" 
            alt="Salon interior" 
            className="w-100 h-100 object-cover opacity-40"
          />
          <div className="position-absolute top-0 start-0 w-100 h-100 hero-gradient-overlay"></div>
        </div>
        
        <div className="position-relative container pt-5 pb-5 d-flex flex-column justify-content-center hero-content">
          <div className="row">
            <div className="col-lg-8 text-white">
              <h1 className="display-1 fw-bold lh-1 mb-4">
                Elevate Your <span className="text-amber fst-italic">Style.</span>
              </h1>
              <p className="lead text-white-50 mb-5" style={{ maxWidth: '600px' }}>
                Premium grooming and styling for men and women. Book your appointment online and skip the waiting line.
              </p>
              <div className="d-flex flex-column flex-sm-row gap-3">
                <Link 
                  to="/booking" 
                  className="btn btn-warning btn-lg rounded-pill px-5 py-3 fw-bold d-flex align-items-center justify-content-center gap-2 text-white border-0 btn-hero-primary"
                >
                  Book Now <ArrowRight size={20} />
                </Link>
                <Link 
                  to="/services" 
                  className="btn btn-outline-light btn-lg rounded-pill px-5 py-3 fw-bold backdrop-blur"
                >
                  Explore Services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Info / Branches */}
      <section className="py-5 bg-white">
        <div className="container py-5">
          <div className="text-center mb-5">
            <h2 className="display-6 fw-bold text-dark">Our Branches</h2>
            <div className="mx-auto mt-4 rounded-pill divider-pill"></div>
            <p className="mt-4 text-secondary mx-auto fs-5" style={{ maxWidth: '700px' }}>We operate specialized branches with dedicated expert stylists to provide you with the best possible service.</p>
          </div>

          <div className="row g-4">
            {/* Men's Branch */}
            <div className="col-md-6">
              <div className="bg-light rounded-4 p-4 p-md-5 border h-100 position-relative overflow-hidden group shadow-hover transition">
                <div className="position-absolute top-0 end-0 rounded-circle branch-card-decoration"></div>
                <h3 className="h3 fw-bold text-dark mb-4 d-flex align-items-center gap-3">
                  <span className="d-flex align-items-center justify-content-center rounded-3 bg-dark text-white fw-bold shadow-sm branch-icon-box">
                    M
                  </span>
                  Men's Salon
                </h3>
                <div className="d-grid gap-4 text-secondary">
                  <div className="d-flex align-items-start gap-3">
                    <Clock size={24} className="flex-shrink-0 text-branch-primary" />
                    <div>
                      <p className="fw-bold text-dark mb-1">Working Hours</p>
                      <p className="mb-0 small">Morning: 9:00 AM – 12:00 PM</p>
                      <p className="mb-0 small">Evening: 5:00 PM – 8:00 PM</p>
                    </div>
                  </div>
                  <div className="d-flex align-items-start gap-3">
                    <CheckCircle2 size={24} className="flex-shrink-0 text-branch-primary" />
                    <div>
                      <p className="fw-bold text-dark mb-1">Popular Services</p>
                      <p className="mb-0 small">Haircuts, Beard Trims, Styling</p>
                    </div>
                  </div>
                </div>
                <div className="mt-5">
                  <Link to="/booking" className="fw-bold text-decoration-none d-flex align-items-center gap-1 hover-arrow text-branch-primary">
                    Book Men's Service <ArrowRight size={18} className="arrow" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Women's Branch */}
            <div className="col-md-6">
              <div className="bg-light rounded-4 p-4 p-md-5 border h-100 position-relative overflow-hidden group shadow-hover transition">
                <div className="position-absolute top-0 end-0 rounded-circle branch-card-decoration"></div>
                <h3 className="h3 fw-bold text-dark mb-4 d-flex align-items-center gap-3">
                  <span className="d-flex align-items-center justify-content-center rounded-3 text-white fw-bold shadow-sm branch-icon-box branch-icon-women">
                    W
                  </span>
                  Women's Salon
                </h3>
                <div className="d-grid gap-4 text-secondary">
                  <div className="d-flex align-items-start gap-3">
                    <Clock size={24} className="flex-shrink-0 text-branch-primary" />
                    <div>
                      <p className="fw-bold text-dark mb-1">Working Hours</p>
                      <p className="mb-0 small">Afternoon: 1:00 PM – 4:00 PM</p>
                    </div>
                  </div>
                  <div className="d-flex align-items-start gap-3">
                    <CheckCircle2 size={24} className="flex-shrink-0 text-branch-primary" />
                    <div>
                      <p className="fw-bold text-dark mb-1">Popular Services</p>
                      <p className="mb-0 small">Hair Coloring, Spa, Advanced Styling</p>
                    </div>
                  </div>
                </div>
                <div className="mt-5">
                  <Link to="/booking" className="fw-bold text-decoration-none d-flex align-items-center gap-1 hover-arrow text-branch-primary">
                    Book Women's Service <ArrowRight size={18} className="arrow" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Services Preview */}
      <section className="py-5 featured-services-section">
        <div className="container py-5">
           <div className="d-flex justify-content-between align-items-end mb-5">
            <div>
              <h2 className="h2 fw-bold text-dark mb-0">Featured Services</h2>
              <div className="mt-3 rounded-pill divider-pill"></div>
            </div>
            <Link to="/services" className="d-none d-sm-flex fw-bold text-decoration-none align-items-center gap-1 text-branch-primary">
              View All <ArrowRight size={18} />
            </Link>
          </div>

          <div className="row g-4">
            {services.length > 0 ? (
              services.slice(0, 3).map(service => (
                <div key={service.id} className="col-lg-4">
                  <div className="bg-white rounded-4 p-4 shadow-sm border h-100 d-flex flex-column transition shadow-hover">
                    <div className="d-flex justify-content-between align-items-start mb-4">
                      <h3 className="h5 fw-bold text-dark mb-0">{service.name}</h3>
                      <span className="badge bg-light text-secondary rounded-pill px-3 py-2 fw-medium">
                        {service.branch === 'Both' ? 'Unisex' : `${service.branch}'s`}
                      </span>
                    </div>
                    <div className="mt-auto pt-4 d-flex align-items-center justify-content-between border-top">
                      <span className="h4 fw-bold mb-0 price-text">₹{service.price}</span>
                      <span className="small text-muted d-flex align-items-center gap-1">
                        <Clock size={16} /> {service.duration}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-12 text-center py-5">
                <p className="text-secondary mb-0">Our services list is currently being updated. Please check back soon or visit our branches.</p>
              </div>
            )}
          </div>
          <div className="mt-5 text-center d-sm-none">
            <Link to="/services" className="btn btn-link fw-bold text-decoration-none d-flex align-items-center justify-content-center gap-1 text-branch-primary">
              View All Services <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
