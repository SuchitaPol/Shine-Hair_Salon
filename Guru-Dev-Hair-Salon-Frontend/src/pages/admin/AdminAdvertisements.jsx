import React, { useState, useEffect } from 'react';
import { useSalonStore } from '../../store';
import { Plus, Trash2, X, Eye, EyeOff } from 'lucide-react';
import '../../styles/pages/admin/AdminAds.css';

export const AdminAds = () => {
  const { ads, addAd, deleteAd, fetchAds } = useSalonStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAds();
  }, [fetchAds]);

  const [formData, setFormData] = useState({
    title: '', description: '', active: true
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addAd(formData);
      setIsModalOpen(false);
      setFormData({ title: '', description: '', active: true });
    } catch (error) {
      alert("Failed to add advertisement");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this advertisement?')) {
      try {
        await deleteAd(id);
      } catch (error) {
        alert("Failed to delete advertisement");
      }
    }
  };

  return (
    <div className="admin-ads-wrapper">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">Advertisements Management</h2>
          <p className="small text-muted mb-0">Manage promotional banners shown on the home page.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn admin-ads-btn-new"
        >
          <Plus size={20} /> New Advertisement
        </button>
      </div>

      <div className="row g-4 row-cols-1 row-cols-md-2 row-cols-lg-3">
        {ads.map(ad => (
          <div key={ad.id} className="col">
            <div className={`admin-ads-card ${ad.active ? 'active' : ''}`}>
              <div className="admin-ads-card-header">
                <div className="d-flex align-items-center gap-2">
                  {ad.active ? <Eye size={16} className="text-warning" /> : <EyeOff size={16} className="text-muted" />}
                  <span className={`admin-ads-status-text ${ad.active ? 'active' : ''}`}>
                    {ad.active ? 'Active on Site' : 'Inactive'}
                  </span>
                </div>
                 <button 
                    onClick={() => handleDelete(ad.id)}
                    className="btn admin-ads-btn-delete"
                  >
                    <Trash2 size={16} />
                  </button>
              </div>
              <div className="admin-ads-card-body">
                <h3 className="h5 fw-bold text-dark mb-2">{ad.title}</h3>
                <p className="small text-muted mb-0 lh-base">{ad.description}</p>
              </div>
            </div>
          </div>
        ))}
        {ads.length === 0 && (
          <div className="col-12">
            <div className="admin-ads-empty-state">
               <div className="opacity-50 mb-3">
                 <Eye size={48} className="text-muted" />
               </div>
               <p className="text-muted small mb-0 fw-medium">No advertisements running. Add one to promote offers on the homepage.</p>
            </div>
          </div>
        )}
      </div>

       {/* Modal */}
       {isModalOpen && (
        <div className="admin-ads-modal-overlay">
          <div className="admin-ads-modal-card">
            <div className="admin-ads-modal-header">
              <h3 className="h5 fw-bold text-dark mb-0">Add Advertisement</h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="btn-close"
              />
            </div>
            <form onSubmit={handleSubmit} className="admin-ads-modal-body">
              <div className="mb-3">
                <label className="admin-ads-form-label">Promo Title</label>
                <input 
                  type="text" required 
                  value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                  className="form-control admin-ads-input"
                  placeholder="e.g. Summer Special"
                  disabled={loading}
                />
              </div>
              <div className="mb-3">
                <label className="admin-ads-form-label">Description</label>
                <textarea 
                  required rows={3}
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                  className="form-control admin-ads-input"
                  placeholder="Get 20% off on all hair coloring services this month!"
                  disabled={loading}
                />
              </div>
              <div className="form-check d-flex align-items-center gap-2 mb-4">
                <input 
                  type="checkbox" id="active"
                  checked={formData.active} onChange={e => setFormData({...formData, active: e.target.checked})}
                  className="form-check-input admin-ads-checkbox"
                  disabled={loading}
                />
                <label htmlFor="active" className="form-check-label small fw-bold text-muted">Set as active (displays on homepage immediately)</label>
              </div>
              <div className="d-flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="btn admin-ads-btn-cancel flex-grow-1"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn admin-ads-btn-publish flex-grow-1"
                  disabled={loading}
                >
                  {loading ? 'Publishing...' : 'Publish Ad'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
