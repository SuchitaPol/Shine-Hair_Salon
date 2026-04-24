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
    <div className="services-page-wrapper">
      {/* Hero Header */}
      <div className="services-hero">
        <div className="services-hero-content container text-center">
          <span className="services-section-tag">The Collection</span>
          <h1 className="display-2 fw-bold text-dark mb-4">Elevate Your <span className="services-accent-text">Style</span></h1>
          <p className="services-hero-lead">
            A curated menu of premium grooming treatments where traditional expertise meets modern artistry.
          </p>
        </div>
      </div>

      <div className="container py-5 services-content-mt">
        {isLoading ? (
          <div className="services-loading-container">
            <Loader2 className="animate-spin services-accent-text" size={48} />
            <p className="services-loading-text">Discovering The Collection...</p>
          </div>
        ) : error ? (
          <div className="services-error-card">
            <div className="services-error-icon">
              <X size={32} />
            </div>
            <h3 className="fw-bold text-dark mb-3">Service Connection Issue</h3>
            <p className="text-muted mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="btn services-btn-retry"
            >
              Retry Connection
            </button>
          </div>
        ) : (
          <div className="row g-5">
            {/* Men's Services */}
            <div className="col-lg-6">
              <div className="services-cat-header">
                <div className="services-cat-icon">
                  <Scissors size={28} />
                </div>
                <span className="services-cat-subtitle">For Him</span>
                <h2 className="services-cat-title">Man Saloon</h2>
              </div>
              
              <div className="services-list-container">
                {menServices.length > 0 ? menServices.map(service => (
                  <div key={service.id} className="services-item">
                    <div className="d-flex justify-content-between align-items-end mb-1">
                      <h3 className="services-item-name mb-0">{service.name}</h3>
                      <div className="services-item-dots"></div>
                      <span className="services-item-price">₹{service.price}</span>
                    </div>
                    <div className="d-flex align-items-center">
                      <span className="services-item-meta">
                        <Clock size={14} /> {service.duration} mins of precision
                      </span>
                      {service.branch === 'Both' && (
                        <span className="services-item-tag">Unisex</span>
                      )}
                    </div>
                  </div>
                )) : (
                  <div className="services-empty-msg">
                    Our man saloon services are currently being updated.
                  </div>
                )}
              </div>
            </div>

            {/* Women's Services */}
            <div className="col-lg-6">
              <div className="services-cat-header">
                <div className="services-cat-icon icon-women">
                  <Sparkles size={28} />
                </div>
                <span className="services-cat-subtitle text-women">For Her</span>
                <h2 className="services-cat-title">Women Saloon</h2>
              </div>
              
              <div className="services-list-container">
                {womenServices.length > 0 ? womenServices.map(service => (
                  <div key={service.id} className="services-item">
                    <div className="d-flex justify-content-between align-items-end mb-1">
                      <h3 className="services-item-name mb-0">{service.name}</h3>
                      <div className="services-item-dots"></div>
                      <span className="services-item-price">₹{service.price}</span>
                    </div>
                    <div className="d-flex align-items-center">
                      <span className="services-item-meta">
                        <Clock size={14} /> {service.duration} mins of artistry
                      </span>
                      {service.branch === 'Both' && (
                        <span className="services-item-tag">Unisex</span>
                      )}
                    </div>
                  </div>
                )) : (
                  <div className="services-empty-msg">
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
