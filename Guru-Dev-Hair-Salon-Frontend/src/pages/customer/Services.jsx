import React, { useEffect, useState } from 'react';
import { useSalonStore } from '../../store';
import { Clock, Loader2, X, Scissors, Sparkles, ChevronRight } from 'lucide-react';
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
          <span className="services-section-tag">SERVICES</span>
          <h1 className="services-hero-title">PRECISION <span className="services-accent-text">MENU</span></h1>
          <p className="services-hero-lead">
            High-performance grooming and styling treatments. Our master technicians use elite tools and products to deliver defined results.
          </p>
        </div>
      </div>

      <div className="container py-5 services-content-mt">
        {isLoading ? (
          <div className="services-loading-container text-center py-5">
            <Loader2 className="animate-spin text-red mb-3" size={48} />
            <p className="services-loading-text">LOADING ELITE COLLECTION...</p>
          </div>
        ) : error ? (
          <div className="services-error-card">
            <div className="services-error-icon">
              <X size={32} />
            </div>
            <h3 className="fw-black text-dark mb-3">CONNECTION ERROR</h3>
            <p className="text-muted mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="btn btn-premium btn-premium-primary"
            >
              RETRY CONNECTION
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
                <span className="services-cat-subtitle">FOR HIM</span>
                <h2 className="services-cat-title">ELITE GROOMING</h2>
              </div>
              
              <div className="services-list-container">
                {menServices.length > 0 ? menServices.map(service => (
                  <div key={service.id} className="services-item">
                    <div className="d-flex justify-content-between align-items-end mb-3">
                      <h3 className="services-item-name mb-0">{service.name}</h3>
                      <div className="services-item-dots"></div>
                      <span className="services-item-price">₹{service.price}</span>
                    </div>
                    <div className="d-flex align-items-center justify-content-between">
                      <span className="services-item-meta">
                        <Clock size={16} /> {service.duration} MINS PRECISION
                        {service.branch === 'Both' && (
                          <span className="services-item-tag">UNISEX</span>
                        )}
                      </span>
                    </div>
                  </div>
                )) : (
                  <div className="services-empty-msg">
                    SERVICE MENU CURRENTLY UPDATING.
                  </div>
                )}
              </div>
            </div>

            {/* Women's Services */}
            <div className="col-lg-6">
              <div className="services-cat-header">
                <div className="services-cat-icon">
                  <Sparkles size={28} />
                </div>
                <span className="services-cat-subtitle">FOR HER</span>
                <h2 className="services-cat-title">PREMIUM STYLING</h2>
              </div>
              
              <div className="services-list-container">
                {womenServices.length > 0 ? womenServices.map(service => (
                  <div key={service.id} className="services-item">
                    <div className="d-flex justify-content-between align-items-end mb-3">
                      <h3 className="services-item-name mb-0">{service.name}</h3>
                      <div className="services-item-dots"></div>
                      <span className="services-item-price">₹{service.price}</span>
                    </div>
                    <div className="d-flex align-items-center justify-content-between">
                      <span className="services-item-meta">
                        <Clock size={16} /> {service.duration} MINS ARTISTRY
                        {service.branch === 'Both' && (
                          <span className="services-item-tag">UNISEX</span>
                        )}
                      </span>
                    </div>
                  </div>
                )) : (
                  <div className="services-empty-msg">
                    SERVICE MENU CURRENTLY UPDATING.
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
