import React, { useState, useEffect } from 'react';
import { useSalonStore } from '../../store';
import { Plus, Edit2, Trash2, X, Check, Loader2 } from 'lucide-react';
import { getAllServices, createService, updateService as updateServiceApi, deleteServiceApi } from '../../api/salonServiceApi';
import '../../styles/pages/admin/AdminServices.css';
import { toast } from 'sonner';

export const AdminServices = () => {
  const { services, setServices } = useSalonStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);


  const [formData, setFormData] = useState({
    name: '', price: '', duration: '', branch: 'Both'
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
      setError('Connection to backend failed. Please ensure the server is running.');
      setServices([]);
      // toast.error is handled globally but we set local error for UI
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleOpenModal = (service) => {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const serviceData = {
      name: formData.name,
      price: Number(formData.price),
      duration: formData.duration,
      branch: formData.branch
    };

    try {
      if (editingId) {
        await updateServiceApi(editingId, serviceData);
        toast.success('Service updated successfully');
      } else {
        await createService(serviceData);
        toast.success('Service created successfully');
      }
      setIsModalOpen(false);
      fetchServices(); // Refresh the list
    } catch (error) {
      console.error('API Error:', error);
      toast.error(editingId ? 'Failed to update service' : 'Failed to create service');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await deleteServiceApi(id);
        toast.success('Service deleted successfully');
        fetchServices(); // Refresh the list
      } catch (error) {
        console.error('Delete error:', error);
        toast.error('Failed to delete service');
      }
    }
  };

  return (
    <div className="admin-services-wrapper">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">Services Management</h2>
          <p className="small text-muted mb-0">Manage salon services, pricing, and durations.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="btn admin-services-btn-add"
        >
          <Plus size={20} /> Add Service
        </button>
      </div>

      <div className="admin-services-card">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr className="admin-services-table-header">
                <th className="px-4 py-3 border-0">Service Name</th>
                <th className="px-4 py-3 border-0">Branch</th>
                <th className="px-4 py-3 border-0">Duration</th>
                <th className="px-4 py-3 border-0">Price</th>
                <th className="px-4 py-3 border-0 text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-5 text-center">
                    <div className="d-flex align-items-center justify-content-center gap-2 text-muted">
                      <Loader2 className="animate-spin" size={20} />
                      Loading services...
                    </div>
                  </td>
                </tr>
              ) : services.map(service => (
                <tr key={service.id}>
                  <td className="px-4 py-3 fw-bold text-dark">{service.name}</td>
                  <td className="px-4 py-3">
                    <span className={`badge admin-services-badge ${service.branch.toUpperCase()}`}>
                      {service.branch === 'Both' ? 'Unisex' : service.branch}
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
                      <p className="fw-bold mb-1">Server Error</p>
                      <p className="small mb-0 opacity-75">{error}</p>
                    </div>
                  </td>
                </tr>
              )}
              {!isLoading && !error && services.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-5 text-center text-muted fst-italic">
                    No services found in database. Click "Add Service" to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="admin-services-modal-overlay">
          <div className="admin-services-modal-card">
            <div className="admin-services-modal-header">
              <h3 className="h5 fw-bold text-dark mb-0">{editingId ? 'Edit Service' : 'Add New Service'}</h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="btn-close"
              />
            </div>
            <form onSubmit={handleSubmit} className="admin-services-modal-body">
              <div className="mb-3">
                <label className="admin-services-form-label">Service Name</label>
                <input 
                  type="text" required 
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  className="form-control admin-services-input"
                  placeholder="e.g. Haircut & Wash"
                />
              </div>
              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label className="admin-services-form-label">Price (₹)</label>
                  <input 
                    type="number" required min="0" step="1"
                    value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})}
                    className="form-control admin-services-input"
                    placeholder="200"
                  />
                </div>
                <div className="col-6">
                  <label className="admin-services-form-label">Duration</label>
                  <input 
                    type="text" required 
                    value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})}
                    className="form-control admin-services-input"
                    placeholder="e.g. 30-45 mins"
                  />
                </div>
              </div>
              <div className="mb-4">
                <label className="admin-services-form-label">Applicable Branch</label>
                <select 
                  value={formData.branch} onChange={e => setFormData({...formData, branch: e.target.value})}
                  className="form-select admin-services-input"
                >
                  <option value="Both">Both Branches</option>
                  <option value="Men">Man Saloon Only</option>
                  <option value="Women">Women Saloon Only</option>
                </select>
              </div>
              <div className="d-flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="btn admin-services-btn-cancel flex-grow-1"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn admin-services-btn-submit flex-grow-1"
                >
                  <Check size={20} className="me-1" /> {editingId ? 'Save Changes' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
