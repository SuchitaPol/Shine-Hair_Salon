import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { AutoTranslate } from '../../components/common/AutoTranslate';
import { useSalonStore } from '../../store';
import { Plus, Edit2, Trash2, X, Check, Loader2, Scissors, Clock, IndianRupee, MapPin, AlertCircle } from 'lucide-react';
import { getAllServices, createService, updateServiceApi, deleteServiceApi } from '../../api/salonServiceApi';
import '../../styles/pages/admin/AdminServices.css';
import { toast } from 'sonner';
import Swal from 'sweetalert2';
import { Pagination } from '../../components/admin/Pagination';

export const AdminServices = () => {
  const { t } = useTranslation();
  const { services, setServices } = useSalonStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [formData, setFormData] = useState({
    name: '', price: '', duration: '', branch: 'Both'
  });

  const [formErrors, setFormErrors] = useState({
    name: '', price: '', duration: '', branch: ''
  });

  // Fetch services on mount
  const fetchServices = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getAllServices();
      setServices(data);
    } catch (err) {
      console.error('Failed to fetch services:', err);
      setError(t('admin.services.connectionFailed'));
      setServices([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const clearFormErrors = () => setFormErrors({ name: '', price: '', duration: '', branch: '' });

  const handleOpenModal = (service) => {
    clearFormErrors();
    if (service) {
      setEditingId(service.id);
      setFormData({
        name: service.name,
        price: service.price.toString(),
        duration: service.duration,
        branch: service.branch
      });
    } else {
      setEditingId(null);
      setFormData({ name: '', price: '', duration: '', branch: 'Both' });
    }
    setIsModalOpen(true);
  };

  // ─── Input Handlers with Validation ───────────────────────────

  const handleNameChange = (e) => {
    const value = e.target.value;
    if (/^[a-zA-Z0-9\s&+\-'()]*$/.test(value)) {
      setFormData({ ...formData, name: value });
      if (value.trim().length > 0 && value.trim().length < 2) {
        setFormErrors({ ...formErrors, name: t('admin.services.validation.nameMin') });
      } else if (value.length > 100) {
        setFormErrors({ ...formErrors, name: t('admin.services.validation.nameMax') });
      } else {
        setFormErrors({ ...formErrors, name: '' });
      }
    }
  };

  const handlePriceChange = (e) => {
    const value = e.target.value;
    // Allow only digits and one decimal point
    if (/^\d*\.?\d{0,2}$/.test(value)) {
      setFormData({ ...formData, price: value });
      const num = parseFloat(value);
      if (value && (isNaN(num) || num <= 0)) {
        setFormErrors({ ...formErrors, price: t('admin.services.validation.pricePositive') });
      } else if (num > 100000) {
        setFormErrors({ ...formErrors, price: t('admin.services.validation.priceMax') });
      } else {
        setFormErrors({ ...formErrors, price: '' });
      }
    }
  };

  const handleDurationChange = (e) => {
    const value = e.target.value;
    setFormData({ ...formData, duration: value });
    if (value.trim().length === 0) {
      setFormErrors({ ...formErrors, duration: '' });
    } else if (value.trim().length > 50) {
      setFormErrors({ ...formErrors, duration: t('admin.services.validation.durationLong') });
    } else {
      setFormErrors({ ...formErrors, duration: '' });
    }
  };

  // ─── Form Validation ──────────────────────────────────────────

  const validateForm = () => {
    const errors = { name: '', price: '', duration: '', branch: '' };
    let isValid = true;

    if (!formData.name.trim()) {
      errors.name = t('admin.services.validation.nameRequired');
      isValid = false;
    } else if (formData.name.trim().length < 2) {
      errors.name = t('admin.services.validation.nameMin');
      isValid = false;
    }

    if (!formData.price) {
      errors.price = t('admin.services.validation.priceRequired');
      isValid = false;
    } else if (isNaN(parseFloat(formData.price)) || parseFloat(formData.price) <= 0) {
      errors.price = t('admin.services.validation.pricePositive');
      isValid = false;
    } else if (parseFloat(formData.price) > 100000) {
      errors.price = t('admin.services.validation.priceMax');
      isValid = false;
    }

    if (!formData.duration.trim()) {
      errors.duration = t('admin.services.validation.durationRequired');
      isValid = false;
    }

    if (!formData.branch) {
      errors.branch = t('admin.services.validation.branchRequired');
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  const isFormValid = () => {
    return (
      formData.name.trim().length >= 2 &&
      formData.price && parseFloat(formData.price) > 0 && parseFloat(formData.price) <= 100000 &&
      formData.duration.trim().length > 0 &&
      formData.branch &&
      !formErrors.name && !formErrors.price && !formErrors.duration && !formErrors.branch
    );
  };

  // ─── Submit ───────────────────────────────────────────────────

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const serviceData = {
      name: formData.name.trim(),
      price: Number(formData.price),
      duration: formData.duration.trim(),
      branch: formData.branch
    };

    setIsSubmitting(true);
    try {
      if (editingId) {
        await updateServiceApi(editingId, serviceData);
        toast.success(t('admin.services.toast.updated'));
      } else {
        await createService(serviceData);
        toast.success(t('admin.services.toast.created'));
      }
      setIsModalOpen(false);
      fetchServices();
    } catch (error) {
      console.error('API Error:', error);
      const data = error.response?.data;
      // Handle backend field validation errors
      if (data && typeof data === 'object' && !data.message) {
        const backendErrors = { name: '', price: '', duration: '', branch: '' };
        if (data.name) backendErrors.name = data.name;
        if (data.price) backendErrors.price = data.price;
        if (data.duration) backendErrors.duration = data.duration;
        if (data.branch) backendErrors.branch = data.branch;
        setFormErrors(backendErrors);
      } else {
        toast.error(data?.message || (editingId ? t('admin.services.toast.updateFailed') : t('admin.services.toast.createFailed')));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(t('admin.services.toast.deleteConfirm'))) {
      try {
        await deleteServiceApi(id);
        toast.success(t('admin.services.toast.deleted'));
        fetchServices();
      } catch (error) {
        console.error('Delete error:', error);
        toast.error(t('admin.services.toast.deleteFailed'));
      }
    }
  };

  // Pagination Logic
  const totalPages = Math.ceil(services.length / itemsPerPage);
  const paginatedServices = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return services.slice(startIndex, startIndex + itemsPerPage);
  }, [services, currentPage]);

  return (
    <div className="admin-services-wrapper">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">{t('admin.services.title')}</h2>
          <p className="small text-muted mb-0">{t('admin.services.subtitle')}</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="btn admin-services-btn-add"
        >
          <Plus size={20} /> {t('admin.services.addService')}
        </button>
      </div>

      <div className="admin-services-card">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr className="admin-services-table-header">
                <th className="px-4 py-3 border-0">{t('admin.services.serviceName')}</th>
                <th className="px-4 py-3 border-0">{t('admin.services.branch')}</th>
                <th className="px-4 py-3 border-0">{t('admin.services.duration')}</th>
                <th className="px-4 py-3 border-0">{t('admin.services.price')}</th>
                <th className="px-4 py-3 border-0 text-end">{t('admin.employees.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-5 text-center">
                    <div className="d-flex align-items-center justify-content-center gap-2 text-muted">
                      <Loader2 className="animate-spin" size={20} />
                      {t('admin.services.loading')}
                    </div>
                  </td>
                </tr>
              ) : paginatedServices.map(service => (
                <tr key={service.id}>
                  <td className="px-4 py-3 fw-bold text-dark">
                    <AutoTranslate text={service.name} i18nKey={`services.items.${service.name}`} />
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge admin-services-badge ${service.branch.toUpperCase()}`}>
                      {service.branch === 'Both' 
                        ? t('common.unisex') 
                        : service.branch === 'Men' 
                          ? t('common.men') 
                          : service.branch === 'Women' 
                            ? t('common.women') 
                            : service.branch}
                    </span>
                  </td>
                  <td className="px-4 py-3 small text-muted">{service.duration}</td>
                  <td className="px-4 py-3 fw-bold admin-services-price">₹{service.price}</td>
                  <td className="px-4 py-3 text-end">
                    <div className="d-flex align-items-center justify-content-end gap-1">
                      <button 
                        onClick={() => handleOpenModal(service)}
                        className="btn admin-services-btn-action"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(service.id)}
                        className="btn admin-services-btn-action-delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && error && (
                <tr>
                  <td colSpan={5} className="px-4 py-5 text-center text-danger border-0">
                    <div className="d-flex flex-column align-items-center gap-2">
                      <p className="fw-bold mb-1">{t('admin.services.serverError')}</p>
                      <p className="small mb-0 opacity-75">{error}</p>
                    </div>
                  </td>
                </tr>
              )}
              {!isLoading && !error && services.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-5 text-center text-muted fst-italic">
                    {t('admin.services.noServices')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination 
          currentPage={currentPage} 
          totalPages={totalPages} 
          onPageChange={setCurrentPage} 
        />
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="admin-services-modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="admin-services-modal-card" onClick={e => e.stopPropagation()}>
            <div className="admin-services-modal-header">
              <div>
                <h3 className="h5 fw-bold text-dark mb-1">{editingId ? t('admin.services.editTitle') : t('admin.services.addTitle')}</h3>
                <p className="small text-muted mb-0">{editingId ? t('admin.services.updateSubtitle') : t('admin.services.createSubtitle')}</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="btn-close"
              />
            </div>
            <form onSubmit={handleSubmit} className="admin-services-modal-body" noValidate>
              {/* Service Name */}
              <div className="admin-svc-field">
                <label className="admin-services-form-label">
                  <Scissors size={13} className="me-1" /> {t('admin.services.serviceName')}
                </label>
                <div className={`admin-svc-input-wrap ${formErrors.name ? 'error' : ''}`}>
                  <input 
                    type="text"
                    value={formData.name}
                    onChange={handleNameChange}
                    className="admin-svc-input"
                    placeholder={t('admin.services.namePlaceholder')}
                    maxLength={100}
                  />
                </div>
                {formErrors.name && (
                  <div className="admin-svc-error"><AlertCircle size={12} /> {formErrors.name}</div>
                )}
              </div>

              {/* Price + Duration Row */}
              <div className="row g-3">
                <div className="col-6">
                  <div className="admin-svc-field">
                    <label className="admin-services-form-label">
                      <IndianRupee size={13} className="me-1" /> {t('admin.services.priceLabel')}
                    </label>
                    <div className={`admin-svc-input-wrap ${formErrors.price ? 'error' : ''}`}>
                      <span className="admin-svc-input-prefix">₹</span>
                      <input 
                        type="text"
                        inputMode="decimal"
                        value={formData.price}
                        onChange={handlePriceChange}
                        className="admin-svc-input"
                        placeholder="200"
                      />
                    </div>
                    {formErrors.price && (
                      <div className="admin-svc-error"><AlertCircle size={12} /> {formErrors.price}</div>
                    )}
                  </div>
                </div>
                <div className="col-6">
                  <div className="admin-svc-field">
                    <label className="admin-services-form-label">
                      <Clock size={13} className="me-1" /> {t('admin.services.duration')}
                    </label>
                    <div className={`admin-svc-input-wrap ${formErrors.duration ? 'error' : ''}`}>
                      <input 
                        type="text"
                        value={formData.duration}
                        onChange={handleDurationChange}
                        className="admin-svc-input"
                        placeholder={t('admin.services.durationPlaceholder')}
                        maxLength={50}
                      />
                    </div>
                    {formErrors.duration && (
                      <div className="admin-svc-error"><AlertCircle size={12} /> {formErrors.duration}</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Branch */}
              <div className="admin-svc-field">
                <label className="admin-services-form-label">
                  <MapPin size={13} className="me-1" /> {t('admin.services.applicableBranch')}
                </label>
                <div className="admin-svc-branch-group">
                  {[
                    { value: 'Both', label: t('admin.services.bothBranches') },
                    { value: 'Men', label: t('admin.services.mensSalon') },
                    { value: 'Women', label: t('admin.services.womensSalon') }
                  ].map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`admin-svc-branch-btn ${formData.branch === opt.value ? 'active' : ''}`}
                      onClick={() => setFormData({ ...formData, branch: opt.value })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {formErrors.branch && (
                  <div className="admin-svc-error"><AlertCircle size={12} /> {formErrors.branch}</div>
                )}
              </div>

              {/* Actions */}
              <div className="d-flex gap-2 mt-4 pt-3 border-top">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="btn admin-services-btn-cancel flex-grow-1"
                >
                  {t('common.cancel')}
                </button>
                <button 
                  type="submit" 
                  disabled={!isFormValid() || isSubmitting}
                  className="btn admin-services-btn-submit flex-grow-1"
                >
                  {isSubmitting ? (
                    <><Loader2 size={18} className="animate-spin me-1" /> {t('admin.services.saving')}</>
                  ) : (
                    <><Check size={20} className="me-1" /> {editingId ? t('admin.employees.saveChanges') : t('admin.services.createService')}</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};