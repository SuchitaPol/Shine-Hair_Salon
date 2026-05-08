import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSalonStore } from '../../store';
import { Plus, Trash2, X, Eye, EyeOff, Upload, FileText, Image as ImageIcon, Video, Instagram, Calendar } from 'lucide-react';
import { getAllAdvertisements, createAdvertisement, deleteAdvertisement, updateAdvertisementStatus } from '../../api/advertisementApi';
import { API_BASE_URL } from '../../api/axiosConfig';
import { toast } from 'sonner';
import '../../styles/pages/admin/AdminAds.css';

export const AdminAdvertisements = () => {
  const { t } = useTranslation();
  const { advertisements, setAdvertisements } = useSalonStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    adType: 'IMAGE',
    externalUrl: '',
    expiryDate: '',
    isActive: true
  });

  const fetchData = async () => {
    try {
      const data = await getAllAdvertisements();
      setAdvertisements(data);
    } catch (err) {
      console.error('Failed to load ads');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const validateForm = () => {
    if (formData.adType === 'IMAGE' && !file) {
      toast.error(t('admin.ads.toast.uploadRequired'));
      return false;
    }
    if (formData.adType === 'YOUTUBE' && !formData.externalUrl.includes('youtube.com') && !formData.externalUrl.includes('youtu.be')) {
      toast.error(t('admin.ads.toast.invalidYoutubeUrl'));
      return false;
    }
    if (formData.adType === 'INSTAGRAM' && !formData.externalUrl.includes('instagram.com')) {
      toast.error(t('admin.ads.toast.invalidInstagramUrl'));
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('adType', formData.adType);
      data.append('externalUrl', formData.externalUrl);
      if (formData.expiryDate) data.append('expiryDate', formData.expiryDate);
      data.append('isActive', formData.isActive);
      if (file) data.append('file', file);

      await createAdvertisement(data);
      setIsModalOpen(false);
      setFile(null);
      setPreview(null);
      setFormData({
        title: '', description: '', adType: 'IMAGE', externalUrl: '', expiryDate: '', isActive: true
      });
      fetchData();
    } catch (err) {
       // Detailed error handling for security/validation
       const errorMsg = err.response?.data?.message || err.message || '';
       if (errorMsg.includes('security')) {
         toast.error(t('admin.ads.toast.invalidFileName'));
       } else {
         toast.error(t('admin.ads.toast.addFailed'));
       }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(t('admin.ads.toast.deleteConfirm'))) {
      try {
        await deleteAdvertisement(id);
        fetchData();
      } catch (err) {
        toast.error(t('admin.ads.toast.deleteFailed'));
      }
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      await updateAdvertisementStatus(id, !currentStatus);
      fetchData();
    } catch (err) {
      toast.error(t('admin.ads.toast.updateStatusFailed'));
    }
  };

  const getAdIcon = (type) => {
    switch (type) {
      case 'IMAGE': return <ImageIcon size={20} />;
      case 'YOUTUBE': return <Video size={20} />;
      case 'INSTAGRAM': return <Instagram size={20} />;
      default: return <FileText size={20} />;
    }
  };

  const isExpired = (date) => {
    if (!date) return false;
    return new Date(date) < new Date();
  };

  return (
    <div className="admin-ads-wrapper">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">{t('admin.ads.title')}</h2>
          <p className="small text-muted mb-0">{t('admin.ads.subtitle')}</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn admin-ads-btn-add">
          <Plus size={20} /> {t('admin.ads.newAd')}
        </button>
      </div>

      <div className="row g-4">
        {advertisements.map(ad => (
          <div key={ad.id} className="col-md-6 col-xl-4">
            <div className={`admin-ad-card ${!ad.isActive ? 'inactive' : ''}`}>
              <div className="admin-ad-media">
                {ad.adType === 'IMAGE' ? (
                  <img src={`${API_BASE_URL}${ad.filePath}`} alt={ad.title} />
                ) : (
                  <div className="admin-ad-media-placeholder">
                    {getAdIcon(ad.adType)}
                    <span className="mt-2 small fw-bold">
                       {ad.adType === 'YOUTUBE' ? t('admin.ads.youtubeVideo') : t('admin.ads.instagramPost')}
                    </span>
                  </div>
                )}
                <div className="admin-ad-badges">
                  <span className={`badge ${ad.isActive ? 'bg-success' : 'bg-secondary'}`}>
                    {ad.isActive ? t('admin.ads.active') : t('admin.ads.inactive')}
                  </span>
                  {isExpired(ad.expiryDate) && (
                    <span className="badge bg-danger ms-1">{t('admin.ads.expired')}</span>
                  )}
                </div>
              </div>
              
              <div className="admin-ad-content">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h3 className="h6 fw-bold text-dark mb-0">{ad.title}</h3>
                  <div className="d-flex gap-1">
                    <button onClick={() => toggleStatus(ad.id, ad.isActive)} className="btn btn-sm btn-light rounded-circle shadow-sm">
                      {ad.isActive ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <button onClick={() => handleDelete(ad.id)} className="btn btn-sm btn-light rounded-circle shadow-sm text-danger">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <p className="small text-muted mb-3 line-clamp-2">{ad.description}</p>
                {ad.expiryDate && (
                  <div className="d-flex align-items-center gap-2 x-small text-muted mt-auto">
                    <Calendar size={12} />
                    <span>{new Date(ad.expiryDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {advertisements.length === 0 && (
          <div className="col-12">
            <div className="text-center py-5 bg-white rounded-4 border dashed">
              <ImageIcon size={48} className="text-muted opacity-25 mb-3" />
              <p className="text-muted mb-0">{t('admin.ads.noAds')}</p>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="admin-ads-modal-overlay">
          <div className="admin-ads-modal-card">
            <div className="admin-ads-modal-header">
              <h3 className="h5 fw-bold text-dark mb-0">{t('admin.ads.newAd')}</h3>
              <button onClick={() => setIsModalOpen(false)} className="btn-close" />
            </div>
            <form onSubmit={handleSubmit} className="admin-ads-modal-body">
              <div className="mb-3">
                <label className="admin-ads-form-label">{t('admin.ads.promoTitle')}</label>
                <input 
                  type="text" required 
                  value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                  className="form-control admin-ads-input" placeholder={t('admin.ads.titlePlaceholder')}
                />
              </div>

              <div className="mb-3">
                <label className="admin-ads-form-label">{t('admin.ads.description')}</label>
                <textarea 
                  rows="2" required
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                  className="form-control admin-ads-input" placeholder={t('admin.ads.descPlaceholder')}
                />
              </div>

              <div className="mb-3">
                <label className="admin-ads-form-label">{t('admin.ads.adType')}</label>
                <div className="row g-2">
                  {[
                    { id: 'IMAGE', icon: <ImageIcon size={16} />, label: t('admin.ads.promoImage') },
                    { id: 'YOUTUBE', icon: <Video size={16} />, label: 'YouTube' },
                    { id: 'INSTAGRAM', icon: <Instagram size={16} />, label: t('admin.ads.igPostReel') }
                  ].map(type => (
                    <div key={type.id} className="col-4">
                      <button
                        type="button"
                        className={`btn btn-sm w-100 border py-2 d-flex flex-column align-items-center gap-1 ${formData.adType === type.id ? 'btn-dark' : 'btn-light'}`}
                        onClick={() => setFormData({...formData, adType: type.id})}
                      >
                        {type.icon}
                        <span className="x-small fw-bold">{type.label}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {formData.adType === 'IMAGE' ? (
                <div className="mb-3">
                  <label className="admin-ads-form-label">{t('admin.ads.uploadImage')}</label>
                  <div className="admin-ads-file-upload">
                    <input type="file" accept="image/*" onChange={handleFileChange} id="adFile" hidden />
                    <label htmlFor="adFile" className="w-100">
                      {preview ? (
                        <div className="position-relative">
                          <img src={preview} className="img-fluid rounded-3 border" alt="Preview" />
                          <div className="admin-ads-file-overlay">{t('admin.ads.clickToUpload')}</div>
                        </div>
                      ) : (
                        <div className="admin-ads-file-placeholder">
                          <Upload size={24} className="text-muted mb-2" />
                          <span className="small text-muted fw-bold">{t('admin.ads.clickToUpload')}</span>
                        </div>
                      )}
                    </label>
                  </div>
                </div>
              ) : (
                <div className="mb-3">
                  <label className="admin-ads-form-label">
                    {formData.adType === 'YOUTUBE' ? 'YouTube Video URL' : 'Instagram URL'}
                  </label>
                  <input 
                    type="url" required 
                    value={formData.externalUrl} onChange={e => setFormData({...formData, externalUrl: e.target.value})}
                    className="form-control admin-ads-input" placeholder="https://..."
                  />
                </div>
              )}

              <div className="row g-3 mb-4">
                <div className="col-6">
                  <label className="admin-ads-form-label">{t('admin.ads.expiryDate')}</label>
                  <input 
                    type="date"
                    value={formData.expiryDate} onChange={e => setFormData({...formData, expiryDate: e.target.value})}
                    className="form-control admin-ads-input"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="col-6">
                  <label className="admin-ads-form-label">{t('admin.ads.activeStatus')}</label>
                  <div className="form-check form-switch mt-2">
                    <input 
                      className="form-check-input" type="checkbox" role="switch" id="activeSwitch"
                      checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})}
                    />
                    <label className="form-check-label x-small text-muted" htmlFor="activeSwitch">
                      {t('admin.ads.activeStatusDesc')}
                    </label>
                  </div>
                </div>
              </div>

              <div className="d-flex gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-light flex-grow-1 py-2 rounded-3 fw-bold">
                  {t('common.cancel')}
                </button>
                <button type="submit" className="btn btn-primary flex-grow-1 py-2 rounded-3 fw-bold d-flex align-items-center justify-content-center" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <span className="d-flex align-items-center gap-2">
                      <Loader2 size={18} className="animate-spin" />
                      {t('admin.ads.publishing')}
                    </span>
                  ) : t('admin.ads.publishAd')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};