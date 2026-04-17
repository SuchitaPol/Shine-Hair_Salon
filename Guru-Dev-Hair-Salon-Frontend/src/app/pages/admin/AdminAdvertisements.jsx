import React, { useState } from 'react';
import { useSalonStore } from '../../store';
import { Plus, Trash2, X, Eye, EyeOff } from 'lucide-react';
import '../../../styles/pages/admin/AdminAds.css';

export const AdminAds = () => {
  const { ads, addAd, deleteAd } = useSalonStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: '', description: '', active: true
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addAd({
      id: Math.random().toString(36).substr(2, 9),
      ...formData
    });
    setIsModalOpen(false);
    setFormData({ title: '', description: '', active: true });
  };

  return (
    <div className="d-grid gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">Advertisements Management</h2>
          <p className="small text-muted mb-0">Manage promotional banners shown on the home page.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn btn-warning px-4 py-2 rounded-3 fw-bold d-flex align-items-center gap-2 shadow-sm border-0 text-white btn-new-ad"
        >
          <Plus size={20} /> New Advertisement
        </button>
      </div>

      <div className="row g-4 row-cols-1 row-cols-md-2 row-cols-lg-3">
        {ads.map(ad => (
          <div key={ad.id} className="col">
            <div className={`card h-100 rounded-4 border shadow-sm overflow-hidden transition-all ${ad.active ? 'ad-card-active shadow-hover' : 'border-light opacity-75'}`}>
              <div className={`card-header border-bottom py-3 px-4 d-flex justify-content-between align-items-center ${ad.active ? 'ad-card-header-active' : 'ad-card-header-inactive'}`}>
                <div className="d-flex align-items-center gap-2">
                  {ad.active ? <Eye size={16} className="text-warning" /> : <EyeOff size={16} className="text-muted" />}
                  <span className={`small fw-bold text-uppercase tracking-wider ${ad.active ? 'text-ad-status-active' : 'text-muted'}`}>
                    {ad.active ? 'Active on Site' : 'Inactive'}
                  </span>
                </div>
                 <button 
                    onClick={() => {
                      if(window.confirm('Delete this advertisement?')) deleteAd(ad.id);
                    }}
                    className="btn btn-link text-muted p-0 shadow-none border-0 hover-danger-text"
                  >
                    <Trash2 size={16} />
                  </button>
              </div>
              <div className="card-body p-4">
                <h3 className="h5 fw-bold text-dark mb-2">{ad.title}</h3>
                <p className="small text-muted mb-0 lh-base">{ad.description}</p>
              </div>
            </div>
          </div>
        ))}
        {ads.length === 0 && (
          <div className="col-12">
            <div className="card rounded-4 border-2 bg-light py-5 text-center empty-ads-card border-light">
               <div className="opacity-50 mb-3">
                 <Eye size={48} className="text-muted" />
               </div>
               <p className="text-muted small mb-0 fw-medium">No advertisements running. Add one to promote offers on the homepage.</p>
            </div>
          </div>
        )}
      </div>

       {/* Modal Overlay */}
       {isModalOpen && (
        <div className="position-fixed top-0 start-0 w-100 h-100 bg-black bg-opacity-50 d-flex align-items-center justify-content-center p-3" style={{ zIndex: 1060 }}>
          <div className="card rounded-4 border-0 shadow-lg w-100 fade-in" style={{ maxWidth: '400px' }}>
            <div className="card-header bg-white border-bottom p-4 d-flex justify-content-between align-items-center">
              <h3 className="h5 fw-bold text-dark mb-0">Add Advertisement</h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="btn btn-link text-muted p-0 shadow-none border-0"
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="card-body p-4 d-grid gap-3">
              <div>
                <label className="form-label small fw-bold text-muted text-uppercase">Promo Title</label>
                <input 
                  type="text" required 
                  value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                  className="form-control border-light bg-light rounded-3 shadow-none p-2"
                  placeholder="e.g. Summer Special"
                />
              </div>
              <div>
                <label className="form-label small fw-bold text-muted text-uppercase">Description</label>
                <textarea 
                  required rows={3}
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                  className="form-control border-light bg-light rounded-3 shadow-none p-2 ad-textarea"
                  placeholder="Get 20% off on all hair coloring services this month!"
                />
              </div>
              <div className="form-check d-flex align-items-center gap-2 mb-2">
                <input 
                  type="checkbox" id="active"
                  checked={formData.active} onChange={e => setFormData({...formData, active: e.target.checked})}
                  className="form-check-input shadow-none border-secondary ad-checkbox"
                />
                <label htmlFor="active" className="form-check-label small fw-bold text-muted">Set as active (displays on homepage immediately)</label>
              </div>
              <div className="d-flex gap-2 pt-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="flex-grow-1 btn btn-light rounded-3 fw-bold py-2 border shadow-none"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-grow-1 btn btn-warning rounded-3 fw-bold py-2 border-0 text-white shadow-none btn-publish-ad"
                >
                  Publish Ad
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
