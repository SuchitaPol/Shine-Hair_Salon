import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { AutoTranslate } from '../../components/common/AutoTranslate';
import { useSalonStore } from '../../store';
import { Plus, Edit2, Trash2, X, Check, Loader2, Search, Filter, User, Scissors, FileText } from 'lucide-react';
import { getAllEmployees, createEmployee, updateEmployeeApi, deleteEmployeeApi } from '../../api/employeeApi';
import { getAllServices } from '../../api/salonServiceApi';
import '../../styles/pages/admin/AdminEmployees.css';
import { toast } from 'sonner';
import Swal from 'sweetalert2';
import { Pagination } from '../../components/admin/Pagination';

export const AdminEmployees = () => {
  const { t } = useTranslation();
  const { employees, setEmployees, services, setServices } = useSalonStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [branchFilter, setBranchFilter] = useState('All');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [formData, setFormData] = useState({
    name: '', role: '', skills: '', serviceIds: []
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [empData, srvData] = await Promise.all([
        getAllEmployees(),
        getAllServices()
      ]);
      setEmployees(empData);
      setServices(srvData);
    } catch (err) {
      console.error('Failed to fetch data:', err);
      toast.error(t('admin.employees.toast.fetchFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (employee) => {
    if (employee) {
      setEditingId(employee.id);
      setFormData({
        name: employee.name,
        role: employee.role,
        skills: employee.skills || '',
        serviceIds: employee.services.map(s => s.id)
      });
    } else {
      setEditingId(null);
      setFormData({ name: '', role: '', skills: '', serviceIds: [] });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Branch and availability are removed from UI, but we provide defaults if the backend expects them
      const submissionData = {
        ...formData,
        branch: 'Both',
        availability: 'Full-time'
      };
      
      if (editingId) {
        await updateEmployeeApi(editingId, submissionData);
        toast.success(t('admin.employees.toast.updated'));
      } else {
        await createEmployee(submissionData);
        toast.success(t('admin.employees.toast.created'));
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      console.error('API Error:', error);
      toast.error(editingId ? t('admin.employees.toast.updateFailed') : t('admin.employees.toast.createFailed'));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(t('admin.employees.toast.deleteConfirm'))) {
      try {
        await deleteEmployeeApi(id);
        toast.success(t('admin.employees.toast.deleted'));
        fetchData();
      } catch (error) {
        console.error('Delete error:', error);
        toast.error(t('admin.employees.toast.deleteFailed'));
      }
    }
  };

  const toggleService = (serviceId) => {
    setFormData(prev => {
      const isSelected = prev.serviceIds.includes(serviceId);
      return {
        ...prev,
        serviceIds: isSelected 
          ? prev.serviceIds.filter(id => id !== serviceId)
          : [...prev.serviceIds, serviceId]
      };
    });
  };

  const filteredEmployees = useMemo(() => {
    const result = employees.filter(emp => {
      const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           emp.role.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBranch = branchFilter === 'All' || emp.branch === branchFilter || emp.branch === 'Both';
      return matchesSearch && matchesBranch;
    });
    return result;
  }, [employees, searchTerm, branchFilter]);

  // Reset to page 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, branchFilter]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const paginatedEmployees = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredEmployees.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredEmployees, currentPage]);

  return (
    <div className="admin-employees-wrapper">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">{t('admin.employees.title')}</h2>
          <p className="small text-muted mb-0">{t('admin.employees.subtitle')}</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="btn admin-employees-btn-add"
        >
          <Plus size={20} /> {t('admin.employees.addEmployee')}
        </button>
      </div>

      <div className="admin-employees-card">
        <div className="admin-employees-filter-bar">
          <div className="row g-3">
            <div className="col-md-6">
              <div className="admin-employees-search-group">
                <Search size={18} className="text-muted" />
                <input 
                  type="text" 
                  className="admin-employees-search-input" 
                  placeholder={t('admin.employees.searchPlaceholder')} 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr className="admin-employees-table-header">
                <th className="px-4 py-3 border-0 text-center">Sr. No.</th>
                <th className="px-4 py-3 border-0">{t('admin.employees.professional')}</th>
                <th className="px-4 py-3 border-0">{t('admin.employees.role')}</th>
                <th className="px-4 py-3 border-0">{t('admin.employees.skills')}</th>
                <th className="px-4 py-3 border-0">{t('admin.employees.assignedServices')}</th>
                <th className="px-4 py-3 border-0 text-end">{t('admin.employees.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-5 text-center">
                    <div className="d-flex align-items-center justify-content-center gap-2 text-muted">
                      <Loader2 className="animate-spin" size={20} />
                      {t('admin.employees.loading')}
                    </div>
                  </td>
                </tr>
              ) : paginatedEmployees.map((emp, index) => (
                <tr key={emp.id}>
                  <td className="px-4 py-3 text-center fw-bold text-muted">
                    {(currentPage - 1) * itemsPerPage + index + 1}
                  </td>
                  <td className="px-4 py-3">
                    <div className="d-flex align-items-center gap-3">
                      <div>
                        <div className="fw-bold text-dark"><AutoTranslate text={emp.name} i18nKey={`admin.employees.stylistNames.${emp.name.trim()}`} /></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="small fw-medium text-dark"><AutoTranslate text={emp.role} /></div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="admin-employees-skills-text">
                      <AutoTranslate text={emp.skills || t('admin.employees.generalSkills')} />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="d-flex flex-wrap gap-1">
                      {emp.services.slice(0, 2).map(s => (
                        <span key={s.id} className="admin-employees-service-tag">
                          <AutoTranslate text={s.name} i18nKey={`services.items.${s.name}`} />
                        </span>
                      ))}
                      {emp.services.length > 2 && (
                        <span className="admin-employees-service-tag count">
                          {t('admin.employees.moreServices', { count: emp.services.length - 2 })}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-end">
                    <div className="d-flex align-items-center justify-content-end gap-1">
                      <button 
                        onClick={() => handleOpenModal(emp)}
                        className="btn admin-employees-btn-action"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(emp.id)}
                        className="btn admin-employees-btn-action-delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && paginatedEmployees.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-5 text-center text-muted fst-italic">
                    {searchTerm ? t('admin.employees.noResults') : t('admin.employees.noEmployees')}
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
        <div className="admin-employees-modal-overlay">
          <div className="admin-employees-modal-card">
            <div className="admin-employees-modal-header">
              <h3 className="h5 fw-bold text-dark mb-0">{editingId ? t('admin.employees.editTitle') : t('admin.employees.addTitle')}</h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="btn-close"
              />
            </div>
            <form onSubmit={handleSubmit} className="admin-employees-modal-body">
              <div className="admin-employees-form-section">
                <span className="admin-employees-section-title">
                  <User size={14} /> {t('admin.employees.professionalDetails')}
                </span>
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="admin-employees-form-label">{t('admin.employees.fullName')}</label>
                    <input 
                      type="text" required 
                      value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                      className="form-control admin-employees-input"
                      placeholder={t('admin.employees.namePlaceholder')}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="admin-employees-form-label">{t('admin.employees.role')}</label>
                    <input 
                      type="text" required 
                      value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}
                      className="form-control admin-employees-input"
                      placeholder={t('admin.employees.rolePlaceholder')}
                    />
                  </div>
                </div>
              </div>

              <div className="admin-employees-form-section">
                <span className="admin-employees-section-title">
                  <FileText size={14} /> {t('admin.employees.experienceSkills')}
                </span>
                <div className="mb-0">
                  <label className="admin-employees-form-label">{t('admin.employees.skills')}</label>
                  <textarea 
                    rows="2"
                    value={formData.skills} onChange={e => setFormData({...formData, skills: e.target.value})}
                    className="form-control admin-employees-input"
                    placeholder={t('admin.employees.skillsPlaceholder')}
                  />
                </div>
              </div>

              <div className="admin-employees-form-section">
                <span className="admin-employees-section-title">
                  <Scissors size={14} /> {t('admin.employees.assignedServices')}
                </span>
                <div className="admin-employees-services-grid">
                  <div className="row g-2">
                    {services.map(service => (
                      <div key={service.id} className="col-md-6">
                        <div 
                          className={`admin-employees-service-item ${formData.serviceIds.includes(service.id) ? 'active' : ''}`}
                          onClick={() => toggleService(service.id)}
                        >
                          <span className="name">
                            <AutoTranslate text={service.name} i18nKey={`services.items.${service.name}`} />
                          </span>
                          {formData.serviceIds.includes(service.id) && (
                            <Check size={14} className="icon" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="d-flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="btn admin-employees-btn-cancel flex-grow-1"
                >
                  {t('common.cancel')}
                </button>
                <button 
                  type="submit" 
                  className="btn admin-employees-btn-submit flex-grow-1"
                >
                  <Check size={20} className="me-1" /> {editingId ? t('admin.employees.saveChanges') : t('admin.employees.addEmployee')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};