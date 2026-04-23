import React, { useEffect, useState } from 'react';
import { useSalonStore } from '../../store';
import { Clock, User, Loader2, X, Scissors, Sparkles } from 'lucide-react';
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
        setError('Unable to load our services menu at this time. Please try again later.');
        setServices([]); 
      } finally {
        setIsLoading(false);
      }
    };

    fetchServices();
  }, [setServices]);

  const menServices = services.filter(s => s.branch === 'Men' || s.branch === 'Both');
  const womenServices = services.filter(s => s.branch === 'Women' || s.branch === 'Both');

  return (
    <div className="services-page min-vh-100">
      {/* Hero Header */}
      <div className="services-hero">
        <div className="hero-pattern"></div>
        <div className="container services-hero-content text-center">
          <span className="section-tag mx-auto">The Collection</span>
          <h1 className="display-2 fw-bold text-dark mb-4">Elevate Your <span className="text-brand-primary">Style</span></h1>
          <p className="text-muted mx-auto fs-5 mb-0" style={{ maxWidth: '600px' }}>
            A curated menu of premium grooming treatments where traditional expertise meets modern artistry.
          </p>
        </div>
      </div>

      <div className="container py-5 mt-n5">
        {isLoading ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-3 bg-white rounded-5 shadow-lg border mt-n5 position-relative z-index-2" style={{ minHeight: '300px' }}>
            <Loader2 className="animate-spin text-brand-primary" size={48} />
            <p className="text-muted fw-bold text-uppercase tracking-widest small">Discovering The Collection...</p>
          </div>
        ) : error ? (
          <div className="text-center py-5 px-4 bg-white rounded-5 border shadow-lg mx-auto mt-n5 position-relative z-index-2" style={{ maxWidth: '600px' }}>
            <div className="icon-box-small bg-danger bg-opacity-10 text-danger mx-auto mb-4" style={{ width: '64px', height: '64px' }}>
              <X size={32} />
            </div>
            <h3 className="fw-bold text-dark mb-3">Service Connection Issue</h3>
            <p className="text-muted mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="btn btn-gold px-5 py-3 rounded-pill fw-bold"
            >
              Retry Connection
            </button>
          </div>
        ) : (
          <div className="row g-5 position-relative z-index-2">
            {/* Men's Services */}
            <div className="col-lg-6">
              <div className="service-category-header">
                <div className="icon-box-luxe">
                  <Scissors size={28} />
                </div>
                <span className="category-subtitle">For Him</span>
                <h2 className="category-title">Man Saloon</h2>
                <div className="category-divider"></div>
              </div>
              
              <div className="d-grid shadow-sm bg-white overflow-hidden rounded-4">
                {menServices.length > 0 ? menServices.map(service => (
                  <div key={service.id} className="service-list-item">
                    <div className="d-flex justify-content-between align-items-end mb-1">
                      <h3 className="service-list-name mb-0">{service.name}</h3>
                      <div className="service-list-dots"></div>
                      <span className="service-list-price">₹{service.price}</span>
                    </div>
                    <div className="d-flex align-items-center">
                      <span className="service-list-meta">
                        <Clock size={14} /> {service.duration} mins of precision
                      </span>
                      {service.branch === 'Both' && (
                        <span className="service-list-tag">Unisex</span>
                      )}
                    </div>
                  </div>
                )) : (
                  <div className="p-5 bg-white text-center text-muted italic">
                    Our man saloon services are currently being updated.
                  </div>
                )}
              </div>
            </div>

            {/* Women's Services */}
            <div className="col-lg-6">
              <div className="service-category-header">
                <div className="icon-box-luxe" style={{ color: 'var(--salon-primary)' }}>
                  <Sparkles size={28} />
                </div>
                <span className="category-subtitle" style={{ color: 'var(--salon-accent)' }}>For Her</span>
                <h2 className="category-title">Women Saloon</h2>
                <div className="category-divider" style={{ background: 'linear-gradient(to right, var(--salon-accent), var(--salon-primary))' }}></div>
              </div>
              
              <div className="d-grid shadow-sm bg-white overflow-hidden rounded-4">
                {womenServices.length > 0 ? womenServices.map(service => (
                  <div key={service.id} className="service-list-item">
                    <div className="d-flex justify-content-between align-items-end mb-1">
                      <h3 className="service-list-name mb-0">{service.name}</h3>
                      <div className="service-list-dots"></div>
                      <span className="service-list-price">₹{service.price}</span>
                    </div>
                    <div className="d-flex align-items-center">
                      <span className="service-list-meta">
                        <Clock size={14} /> {service.duration} mins of artistry
                      </span>
                      {service.branch === 'Both' && (
                        <span className="service-list-tag">Unisex</span>
                      )}
                    </div>
                  </div>
                )) : (
                  <div className="p-5 bg-white text-center text-muted italic">
                    Our women saloon services are currently being updated.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
