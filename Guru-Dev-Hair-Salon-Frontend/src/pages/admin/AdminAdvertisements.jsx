import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSalonStore } from '../../store';
import { Plus, Trash2, X, Eye, EyeOff, Upload, FileText, Image as ImageIcon, Video, Instagram, Calendar, Loader2 } from 'lucide-react';
import { getAllAdvertisements, createAdvertisement, deleteAdvertisementApi, updateAdvertisementStatus } from '../../api/advertisementApi';
import { API_BASE_URL } from '../../api/axiosConfig';
import { toast } from 'sonner';
import '../../styles/pages/admin/AdminAds.css';

export const AdminAdvertisements = () => {
  const { t } = useTranslation();
  const { ads: advertisements, setAds: setAdvertisements } = useSalonStore();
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
      
      // Map frontend fields to backend AdvertisementRequestDto
      const advertisementData = {
        title: formData.title,
        description: formData.description,
        type: formData.adType,
        mediaUrl: formData.externalUrl,
        active: formData.isActive,
        // Convert YYYY-MM-DD to LocalDateTime string
        expiryDate: formData.expiryDate ? `${formData.expiryDate}T00:00:00` : null
      };

      data.append('advertisement', new Blob([JSON.stringify(advertisementData)], { type: 'application/json' }));
      if (file) data.append('file', file);

      await createAdvertisement(data);
      toast.success(t('admin.ads.toast.addSuccess') || 'Advertisement published successfully!');
      setIsModalOpen(false);
      setFile(null);
      setPreview(null);
      setFormData({
        title: '', description: '', adType: 'IMAGE', externalUrl: '', expiryDate: '', isActive: true
      });
      await fetchData();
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
        await deleteAdvertisementApi(id);
        fetchData();
      } catch (err) {
        toast.error(t('admin.ads.toast.deleteFailed'));
      }
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    // Optimistic UI update for real-time feel
    const originalAds = [...advertisements];
    const updatedAds = advertisements.map(ad => 
      ad.id === id ? { ...ad, active: !currentStatus } : ad
    );
    setAdvertisements(updatedAds);

    try {
      await updateAdvertisementStatus(id, !currentStatus);
      toast.success(t('admin.ads.toast.statusUpdated'));
    } catch (err) {
      // Rollback on failure
      setAdvertisements(originalAds);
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
        <button onClick={() => setIsModalOpen(true)} className="btn admin-ads-btn-new shadow-sm">
          <Plus size={20} className="me-2" /> {t('admin.ads.newAd')}
        </button>
      </div>

      <div className="row g-4">
        {advertisements.map(ad => (
          <div key={ad.id} className="col-md-6 col-xl-4">
            <div className={`admin-ads-card ${ad.active ? 'active' : ''}`}>
              <div className="admin-ads-card-header">
                <span className={`admin-ads-status-text ${ad.active ? 'active' : ''}`}>
                  {ad.active ? t('admin.ads.active') : t('admin.ads.inactive')}
                </span>
                <div className="d-flex gap-3 align-items-center">
                  <label className="admin-ads-toggle mb-0">
                    <input 
                      type="checkbox" 
                      checked={ad.active} 
                      onChange={() => toggleStatus(ad.id, ad.active)} 
                    />
                    <span className="admin-ads-slider"></span>
                  </label>
                  <button onClick={() => handleDelete(ad.id)} className="admin-ads-btn-delete">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <div className="admin-ads-card-media">
                {ad.type === 'IMAGE' ? (
                  <img src={`${API_BASE_URL}${ad.mediaUrl}`} alt={ad.title} className="admin-ads-preview-img" />
                ) : (
                  <div className="admin-ads-no-media">
                    {getAdIcon(ad.type)}
                    <span className="mt-2 x-small fw-bold">
                       {ad.type === 'YOUTUBE' ? t('admin.ads.youtubeVideo') : t('admin.ads.instagramPost')}
                    </span>
                  </div>
                )}
                {isExpired(ad.expiryDate) && (
                  <div className="position-absolute top-0 start-0 m-2">
                    <span className="admin-ads-expired-tag">
                      {t('admin.ads.expired')}
                    </span>
                  </div>
                )}
              </div>
              
              <div className="admin-ads-card-body">
                <h3 className="h6 fw-bold text-dark mb-2">{ad.title}</h3>
                <p className="small text-muted mb-3 line-clamp-2" style={{ minHeight: '3em' }}>{ad.description}</p>
                
                <div className="d-flex align-items-center justify-content-between mt-3 pt-3 border-top">
                  {ad.expiryDate ? (
                    <div className="d-flex align-items-center gap-2 x-small text-muted">
                      <Calendar size={12} />
                      <span>{new Date(ad.expiryDate).toLocaleDateString()}</span>
                    </div>
                  ) : <div></div>}
                  <div className="text-primary">
                    {getAdIcon(ad.type)}
                  </div>
                  </div>
                  </div>
                  </div>
                  </div>
                  ))}

        {advertisements.length === 0 && (
          <div className="col-12">
            <div className="admin-ads-empty-state">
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
              <h3 className="h5 fw-bold text-dark mb-0 ms-3">{t('admin.ads.newAd')}</h3>
              <button onClick={() => setIsModalOpen(false)} className="btn-close me-2" />
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="admin-ads-modal-body">
                <div className="admin-ads-form-section">
                  <span className="admin-ads-section-title">
                    <FileText size={14} /> {t('admin.ads.promoDetails')}
                  </span>
                  <div className="mb-3">
                    <label className="admin-ads-form-label">{t('admin.ads.promoTitle')}</label>
                    <div className="admin-ads-input-group">
                      <div className="admin-ads-input-icon"><FileText size={18} /></div>
                      <input 
                        type="text" required 
                        value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                        className="form-control admin-ads-input admin-ads-input-with-icon w-100" 
                        placeholder={t('admin.ads.titlePlaceholder')}
                      />
                    </div>
                  </div>
                  <div className="mb-0">
                    <label className="admin-ads-form-label">{t('admin.ads.description')}</label>
                    <textarea 
                      rows="2" required
                      value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                      className="form-control admin-ads-input w-100" placeholder={t('admin.ads.descPlaceholder')}
                    />
                  </div>
                </div>

                <div className="admin-ads-form-section">
                  <span className="admin-ads-section-title">
                    <ImageIcon size={14} /> {t('admin.ads.mediaConfig')}
                  </span>
                  <div className="mb-3">
                    <label className="admin-ads-form-label">{t('admin.ads.adType')}</label>
                    <div className="row g-2">
                      {[
                        { id: 'IMAGE', icon: <ImageIcon size={16} />, label: t('admin.ads.promoImage') },
                        { id: 'YOUTUBE', icon: <Video size={16} />, label: t('admin.ads.youtubeVideo') },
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
                    <div className="mb-0">
                      <label className="admin-ads-form-label">{t('admin.ads.uploadImage')}</label>
                      <div className="admin-ads-file-upload-container">
                        <input type="file" accept="image/*" onChange={handleFileChange} id="adFile" hidden />
                        <label htmlFor="adFile" className="admin-ads-file-upload-label w-100">
                          {preview ? (
                            <div className="position-relative w-100 h-100">
                              <img src={preview} className="admin-ads-upload-preview w-100" alt="Preview" />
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
                    <div className="mb-0">
                      <label className="admin-ads-form-label">
                        {formData.adType === 'YOUTUBE' ? t('admin.ads.youtubeUrl') : t('admin.ads.instagramUrl')}
                      </label>
                      <div className="admin-ads-input-group">
                        <div className="admin-ads-input-icon">
                          {formData.adType === 'YOUTUBE' ? <Video size={18} /> : <Instagram size={18} />}
                        </div>
                        <input 
                          type="url" required 
                          value={formData.externalUrl} onChange={e => setFormData({...formData, externalUrl: e.target.value})}
                          className="form-control admin-ads-input admin-ads-input-with-icon w-100" placeholder="https://..."
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="admin-ads-form-section mb-0">
                  <span className="admin-ads-section-title">
                    <Calendar size={14} /> {t('admin.ads.scheduling')}
                  </span>
                  <div className="row g-3">
                    <div className="col-6">
                      <label className="admin-ads-form-label">{t('admin.ads.expiryDate')}</label>
                      <input 
                        type="date"
                        value={formData.expiryDate} onChange={e => setFormData({...formData, expiryDate: e.target.value})}
                        className="form-control admin-ads-input w-100"
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div className="col-6">
                      <label className="admin-ads-form-label">{t('admin.ads.activeStatus')}</label>
                      <div className="form-check form-switch mt-2">
                        <input 
                          className="form-check-input admin-ads-checkbox" type="checkbox" role="switch" id="activeSwitch"
                          checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})}
                        />
                        <label className="form-check-label x-small text-muted ms-2" htmlFor="activeSwitch">
                          {t('admin.ads.activeStatusDesc')}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="admin-ads-modal-footer d-flex gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn admin-ads-btn-cancel flex-grow-1">
                  {t('common.cancel')}
                </button>
                <button type="submit" className="btn admin-ads-btn-publish flex-grow-1 d-flex align-items-center justify-content-center" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin me-2" />
                      {t('admin.ads.publishing')}
                    </>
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