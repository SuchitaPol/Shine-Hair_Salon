import React, { useEffect, useState } from 'react';
import { useSalonStore } from '../../store';
import { Clock, User, Loader2, X } from 'lucide-react';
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
        setError('Unable to load services at this time. Please try again later.');
        setServices([]); // Ensure services is empty on error
      } finally {
        setIsLoading(false);
      }
    };

    fetchServices();
  }, [setServices]);

  const menServices = services.filter(s => s.branch === 'Men' || s.branch === 'Both');
  const womenServices = services.filter(s => s.branch === 'Women' || s.branch === 'Both');

  return (
    <div className="bg-light min-vh-100 py-5">
      <div className="container py-4">
        <div className="text-center mb-5">
          <h1 className="display-4 fw-bold text-dark mb-4">Our Services Menu</h1>
          <div className="mx-auto rounded-pill mb-4 services-divider-pill"></div>
          <p className="text-secondary mx-auto fs-5" style={{ maxWidth: '700px' }}>
            Discover our comprehensive range of grooming and styling services. We use premium products and techniques to ensure you look your absolute best.
          </p>
        </div>

        {isLoading ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-3">
            <Loader2 className="animate-spin text-warning" size={48} />
            <p className="text-muted fw-medium">Loading our services menu...</p>
          </div>
        ) : error ? (
          <div className="text-center py-5 px-4 bg-white rounded-4 border shadow-sm mx-auto" style={{ maxWidth: '600px' }}>
            <div className="services-icon-box bg-danger bg-opacity-10 text-danger mx-auto mb-4" style={{ width: '64px', height: '64px' }}>
              <X size={32} />
            </div>
            <h3 className="h4 fw-bold text-dark mb-3">Service Connection Issue</h3>
            <p className="text-secondary mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="btn btn-warning px-4 py-2 rounded-3 fw-bold text-white border-0"
            >
              Retry Connection
            </button>
          </div>
        ) : (
          <div className="row g-5">
            {/* Men's Services */}
            <div className="col-lg-6">
              <div className="d-flex align-items-center gap-4 mb-4 text-white p-4 rounded-4 shadow services-branch-header-men">
                <div className="d-flex align-items-center justify-content-center rounded-3 services-icon-box services-icon-men">
                  <User size={24} />
                </div>
                <div>
                  <h2 className="h4 fw-bold mb-0">Men's Salon</h2>
                  <p className="text-white-50 small mb-0 mt-1">Grooming & Styling</p>
                </div>
              </div>
              
              <div className="d-grid gap-3">
                {menServices.length > 0 ? menServices.map(service => (
                  <div key={service.id} className="bg-white p-4 rounded-4 border shadow-sm service-card transition">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <h3 className="h5 fw-bold text-dark mb-0 service-name">{service.name}</h3>
                      <span className="h5 fw-bold text-dark mb-0 text-nowrap">₹{service.price}</span>
                    </div>
                    <div className="d-flex align-items-center gap-3 small text-muted">
                      <span className="d-flex align-items-center gap-1">
                        <Clock size={16} className="text-amber" /> {service.duration}
                      </span>
                      {service.branch === 'Both' && (
                        <span className="badge bg-light text-secondary fw-medium px-2 py-1">Unisex</span>
                      )}
                    </div>
                  </div>
                )) : (
                  <p className="text-muted fst-italic">No services listed yet.</p>
                )}
              </div>
            </div>

            {/* Women's Services */}
            <div className="col-lg-6">
              <div className="d-flex align-items-center gap-4 mb-4 p-4 rounded-4 shadow-sm border services-branch-header-women">
                <div className="d-flex align-items-center justify-content-center rounded-3 text-white services-icon-box">
                  <User size={24} />
                </div>
                <div>
                  <h2 className="h4 fw-bold mb-0 services-title-women">Women's Salon</h2>
                  <p className="small mb-0 mt-1 services-subtitle-women">Care & Styling</p>
                </div>
              </div>
              
              <div className="d-grid gap-3">
                {womenServices.length > 0 ? womenServices.map(service => (
                  <div key={service.id} className="bg-white p-4 rounded-4 border shadow-sm service-card transition">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <h3 className="h5 fw-bold text-dark mb-0 service-name">{service.name}</h3>
                      <span className="h5 fw-bold text-dark mb-0 text-nowrap">₹{service.price}</span>
                    </div>
                    <div className="d-flex align-items-center gap-3 small text-muted">
                      <span className="d-flex align-items-center gap-1">
                        <Clock size={16} className="text-amber" /> {service.duration}
                      </span>
                      {service.branch === 'Both' && (
                        <span className="badge bg-light text-secondary fw-medium px-2 py-1">Unisex</span>
                      )}
                    </div>
                  </div>
                )) : (
                  <p className="text-muted fst-italic">No services listed yet.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
