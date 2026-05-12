import React, { useState, useEffect } from 'react';
import { useSalonStore } from '../../store';
import { Plus, Trash2, X, Eye, EyeOff, Upload, FileText, Image as ImageIcon, Video, Instagram, Calendar } from 'lucide-react';
import { API_BASE_URL } from '../../api/axiosConfig';
import Swal from 'sweetalert2';
import '../../styles/pages/admin/AdminAds.css';

export const AdminAds = () => {
  const { ads, addAd, updateAd, deleteAd, fetchAds } = useSalonStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    fetchAds();
  }, [fetchAds]);

  const [formData, setFormData] = useState({
    title: '', description: '', active: true, type: 'IMAGE', mediaUrl: '', expiryDate: ''
  });
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (e) => {
    setErrorMsg('');
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate double extension
      if (selectedFile.name.split('.').length > 2) {
        setErrorMsg('Invalid file name: double extensions are not allowed for security reasons.');
        return;
      }

      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(selectedFile.type)) {
        setErrorMsg('Invalid file type. Only JPG, PNG, and WEBP are allowed.');
        return;
      }

      setFile(selectedFile);
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
    }
  };

  const validateUrl = () => {
    if (formData.type === 'YOUTUBE') {
      const ytRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/;
      if (!ytRegex.test(formData.mediaUrl)) {
        setErrorMsg('Please enter a valid YouTube URL.');
        return false;
      }
    } else if (formData.type === 'INSTAGRAM') {
      const igRegex = /^(https?:\/\/)?(www\.)?(instagram\.com)\/.+$/;
      if (!igRegex.test(formData.mediaUrl)) {
        setErrorMsg('Please enter a valid Instagram URL.');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (formData.type !== 'IMAGE' && !validateUrl()) {
      return;
    }

    if (formData.type === 'IMAGE' && !file && !previewUrl) {
      setErrorMsg('Please upload an image for IMAGE type advertisement.');
      return;
    }

    setLoading(true);
    try {
      const formDataToSend = new FormData();
      const adJson = JSON.stringify({
        title: formData.title,
        description: formData.description,
        active: formData.active,
        type: formData.type,
        mediaUrl: formData.mediaUrl || null,
        expiryDate: formData.expiryDate ? formData.expiryDate : null
      });
      formDataToSend.append('advertisement', new Blob([adJson], { type: 'application/json' }));
      if (file && formData.type === 'IMAGE') {
        formDataToSend.append('file', file);
      }

      await addAd(formDataToSend);
      closeModal();
    } catch (error) {
      setErrorMsg(error.response?.data?.message || "Failed to add advertisement");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        await deleteAd(id);
        Swal.fire(
          'Deleted!',
          'Your advertisement has been deleted.',
          'success'
        );
      } catch (error) {
        Swal.fire(
          'Error!',
          'Failed to delete advertisement',
          'error'
        );
      }
    }
  };

  const handleToggleActive = async (ad) => {
    try {
      const formDataToSend = new FormData();
      const adJson = JSON.stringify({
        title: ad.title,
        description: ad.description,
        active: !ad.active,
        type: ad.type,
        mediaUrl: ad.mediaUrl,
        expiryDate: ad.expiryDate
      });
      formDataToSend.append('advertisement', new Blob([adJson], { type: 'application/json' }));

      await updateAd(ad.id, formDataToSend);
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to update status";
      Swal.fire({
        title: 'Error!',
        text: `Failed to update status: ${errorMsg}`,
        icon: 'error'
      });
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFile(null);
    setPreviewUrl(null);
    setErrorMsg('');
    setFormData({ title: '', description: '', active: true, type: 'IMAGE', mediaUrl: '', expiryDate: '' });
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
                <div className="d-flex align-items-center gap-3">
                  <label className="admin-ads-toggle">
                    <input
                      type="checkbox"
                      checked={ad.active}
                      onChange={() => handleToggleActive(ad)}
                    />
                    <span className="admin-ads-slider"></span>
                  </label>
                  <span className={`admin-ads-status-text ${ad.active ? 'active' : ''}`}>
                    {ad.active ? 'Active' : 'Inactive'}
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
                {ad.type === 'IMAGE' && ad.mediaUrl ? (
                  <img src={`${API_BASE_URL}${ad.mediaUrl}`} alt={ad.title} className="admin-ads-preview-img" />
                ) : ad.type === 'YOUTUBE' ? (
                  <div className="admin-ads-file-placeholder bg-light">
                    <Video size={48} className="text-danger" />
                    <span className="small mt-2 text-muted fw-bold">YouTube Video</span>
                  </div>
                ) : ad.type === 'INSTAGRAM' ? (
                  <div className="admin-ads-file-placeholder bg-light">
                    <Instagram size={48} className="text-danger" />
                    <span className="small mt-2 text-muted fw-bold">Instagram Post</span>
                  </div>
                ) : (
                  <div className="admin-ads-no-media">
                    <ImageIcon size={32} className="text-muted opacity-50" />
                    <span className="small mt-2 text-muted">No Media attached</span>
                  </div>
                )}
              </div>
              <div className="admin-ads-card-body">
                <div className="d-flex align-items-center gap-2 mb-2">
                  {ad.type === 'YOUTUBE' && <Video size={16} className="text-danger" />}
                  {ad.type === 'INSTAGRAM' && <Instagram size={16} className="text-danger" />}
                  {ad.type === 'IMAGE' && <ImageIcon size={16} className="text-primary" />}
                  <span className="badge bg-light text-dark border">{ad.type}</span>
                  {ad.expiryDate && (
                    <span className="badge bg-light text-warning border d-flex align-items-center gap-1">
                      <Calendar size={12} /> {new Date(ad.expiryDate).toLocaleDateString()}
                    </span>
                  )}
                  {ad.expiryDate && new Date(ad.expiryDate) < new Date() && (
                    <span className="admin-ads-expired-tag ms-auto">
                      Expired
                    </span>
                  )}
                </div>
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
              <div className="d-flex align-items-center gap-2">
                <div className="bg-primary-light p-2 rounded-3 text-primary">
                  <Plus size={20} />
                </div>
                <h3 className="h5 fw-bold text-dark mb-0">New Advertisement</h3>
              </div>
              <button
                onClick={closeModal}
                className="btn-close"
              />
            </div>
            <form onSubmit={handleSubmit} className="p-0">
              <div className="admin-ads-modal-body">
                {errorMsg && (
                  <div className="alert alert-danger py-2 small fw-bold d-flex align-items-center gap-2 mb-4 border-0 shadow-sm">
                    <X size={16} /> {errorMsg}
                  </div>
                )}

                {/* Section 1: Content Details */}
                <div className="admin-ads-form-section">
                  <span className="admin-ads-section-title">
                    <FileText size={14} /> 1. Content Details
                  </span>
                  <div className="mb-3">
                    <label className="admin-ads-form-label">Promo Title</label>
                    <div className="admin-ads-input-group">
                      <Plus className="admin-ads-input-icon" size={18} />
                      <input
                        type="text" required
                        value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })}
                        className="form-control admin-ads-input admin-ads-input-with-icon"
                        placeholder="e.g. Summer Special"
                        disabled={loading}
                      />
                    </div>
                  </div>
                  <div className="mb-0">
                    <label className="admin-ads-form-label">Description</label>
                    <textarea
                      required rows={3}
                      value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}
                      className="form-control admin-ads-input"
                      placeholder="Describe the offer..."
                      disabled={loading}
                      style={{ paddingLeft: '12px' }}
                    />
                  </div>
                </div>

                {/* Section 2: Media Configuration */}
                <div className="admin-ads-form-section">
                  <span className="admin-ads-section-title">
                    <ImageIcon size={14} /> 2. Media Configuration
                  </span>
                  <div className="mb-3">
                    <label className="admin-ads-form-label">Advertisement Type</label>
                    <div className="admin-ads-input-group">
                      <ImageIcon className="admin-ads-input-icon" size={18} />
                      <select
                        className="form-select admin-ads-input admin-ads-input-with-icon"
                        value={formData.type}
                        onChange={e => setFormData({ ...formData, type: e.target.value, mediaUrl: '' })}
                        disabled={loading}
                      >
                        <option value="IMAGE">Promotional Image</option>
                        <option value="YOUTUBE">YouTube Video</option>
                        <option value="INSTAGRAM">Instagram Post/Reel</option>
                      </select>
                    </div>
                  </div>

                  {formData.type === 'IMAGE' ? (
                    <div>
                      <label className="admin-ads-form-label">Upload Image</label>
                      <div className="admin-ads-file-upload-container">
                        <input
                          type="file"
                          id="adFile"
                          onChange={handleFileChange}
                          className="d-none"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={loading}
                        />
                        <label htmlFor="adFile" className="admin-ads-file-upload-label">
                          {previewUrl ? (
                            <img src={previewUrl} alt="Preview" className="admin-ads-upload-preview" />
                          ) : (
                            <div className="d-flex flex-column align-items-center py-3">
                              <Upload size={32} className="text-primary opacity-50 mb-2" />
                              <span className="small text-muted fw-bold">Click to upload image</span>
                              <span className="x-small text-muted mt-1">(JPG, PNG, WEBP)</span>
                            </div>
                          )}
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="admin-ads-form-label">{formData.type === 'YOUTUBE' ? 'YouTube' : 'Instagram'} URL</label>
                      <div className="admin-ads-input-group">
                        {formData.type === 'YOUTUBE' ? <Video className="admin-ads-input-icon" size={18} /> : <Instagram className="admin-ads-input-icon" size={18} />}
                        <input
                          type="url" required
                          value={formData.mediaUrl} onChange={e => setFormData({ ...formData, mediaUrl: e.target.value })}
                          className="form-control admin-ads-input admin-ads-input-with-icon"
                          placeholder={`https://www.${formData.type === 'YOUTUBE' ? 'youtube.com/watch?v=...' : 'instagram.com/p/...'}`}
                          disabled={loading}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Section 3: Ad Settings */}
                <div className="admin-ads-form-section mb-0">
                  <span className="admin-ads-section-title">
                    <Calendar size={14} /> 3. Ad Settings
                  </span>
                  <div className="mb-3">
                    <label className="admin-ads-form-label">Expiry Date (Optional)</label>
                    <div className="admin-ads-input-group">
                      <Calendar className="admin-ads-input-icon" size={18} />
                      <input
                        type="datetime-local"
                        value={formData.expiryDate} onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                        className="form-control admin-ads-input admin-ads-input-with-icon"
                        min={new Date().toISOString().slice(0, 16)}
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div className="form-check d-flex align-items-center gap-3 p-0 m-0">
                    <label className="admin-ads-toggle">
                      <input
                        type="checkbox"
                        checked={formData.active}
                        onChange={e => setFormData({ ...formData, active: e.target.checked })}
                        disabled={loading}
                      />
                      <span className="admin-ads-slider"></span>
                    </label>
                    <div>
                      <span className="d-block small fw-bold text-dark">Active Status</span>
                      <small className="text-muted">Display on homepage immediately after publishing.</small>
                    </div>
                  </div>
                </div>
              </div>

              <div className="admin-ads-modal-footer d-flex gap-2">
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
                  {loading ? (
                    <span className="d-flex align-items-center justify-content-center gap-2">
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                      Publishing...
                    </span>
                  ) : 'Publish Advertisement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
