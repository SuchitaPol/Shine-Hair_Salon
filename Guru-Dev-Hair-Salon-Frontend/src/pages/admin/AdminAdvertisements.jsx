import React, { useState, useEffect } from 'react';
import { useSalonStore } from '../../store';
import { Plus, Trash2, X, Eye, EyeOff, Upload, FileText, Image as ImageIcon } from 'lucide-react';
import '../../styles/pages/admin/AdminAds.css';

export const AdminAds = () => {
  const { ads, addAd, deleteAd, fetchAds } = useSalonStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    fetchAds();
  }, [fetchAds]);

  const [formData, setFormData] = useState({
    title: '', description: '', active: true
  });

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formDataToSend = new FormData();
      const adJson = JSON.stringify({
        title: formData.title,
        description: formData.description,
        active: formData.active
      });
      formDataToSend.append('advertisement', new Blob([adJson], { type: 'application/json' }));
      if (file) {
        formDataToSend.append('file', file);
      }
      
      await addAd(formDataToSend);
      setIsModalOpen(false);
      setFormData({ title: '', description: '', active: true });
      setFile(null);
      setPreviewUrl(null);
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

  const closeModal = () => {
    setIsModalOpen(false);
    setFile(null);
    setPreviewUrl(null);
    setFormData({ title: '', description: '', active: true });
  };

  const getFileIcon = (url) => {
    if (!url) return null;
    if (url.toLowerCase().endsWith('.pdf')) return <FileText size={48} className="text-danger" />;
    return null;
  };

  const isImage = (url) => {
    if (!url) return false;
    const lower = url.toLowerCase();
    return lower.endsWith('.jpg') || 
           lower.endsWith('.jpeg') || 
           lower.endsWith('.png') || 
           lower.endsWith('.webp') || 
           lower.endsWith('.gif') || 
           lower.endsWith('.avif') || 
           lower.endsWith('.jfif');
  };

  return (
    <div className="admin-ads-wrapper">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">Advertisements Management</h2>
          <p className="small text-muted mb-0">Manage promotional banners and files shown on the home page.</p>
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
              <div className="admin-ads-card-media">
                {ad.imageUrl ? (
                  isImage(ad.imageUrl) ? (
                    <img src={`http://localhost:8080${ad.imageUrl}`} alt={ad.title} className="admin-ads-preview-img" />
                  ) : (
                    <div className="admin-ads-file-placeholder">
                      {getFileIcon(ad.imageUrl) || <FileText size={48} className="text-muted" />}
                      <span className="small mt-2 text-muted">Document Attached</span>
                    </div>
                  )
                ) : (
                  <div className="admin-ads-no-media">
                    <ImageIcon size={32} className="text-muted opacity-50" />
                    <span className="small mt-2 text-muted">No Visual attached</span>
                  </div>
                )}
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
                onClick={closeModal} 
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
              
              <div className="mb-3">
                <label className="admin-ads-form-label">Upload Image/Banner/PDF</label>
                <div className="admin-ads-file-upload-container">
                  <input 
                    type="file" 
                    id="adFile"
                    onChange={handleFileChange}
                    className="d-none"
                    accept="image/*,.pdf"
                    disabled={loading}
                  />
                  <label htmlFor="adFile" className="admin-ads-file-upload-label">
                    {previewUrl ? (
                      file.type.startsWith('image/') ? (
                        <img src={previewUrl} alt="Preview" className="admin-ads-upload-preview" />
                      ) : (
                        <div className="d-flex flex-column align-items-center py-3">
                           <FileText size={32} className="text-primary mb-2" />
                           <span className="small text-dark fw-bold">{file.name}</span>
                        </div>
                      )
                    ) : (
                      <div className="d-flex flex-column align-items-center py-3">
                        <Upload size={32} className="text-muted mb-2" />
                        <span className="small text-muted">Click to upload file</span>
                        <span className="x-small text-muted mt-1">(Image, Banner or PDF)</span>
                      </div>
                    )}
                  </label>
                </div>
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
                  onClick={closeModal} 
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
