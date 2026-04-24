import React, { useState, useEffect } from 'react';
import { useSalonStore } from '../../store';
import { Plus, Edit2, Trash2, X, Check, Loader2, Search, Filter } from 'lucide-react';
import { getAllEmployees, createEmployee, updateEmployeeApi, deleteEmployeeApi } from '../../api/employeeApi';
import { getAllServices } from '../../api/salonServiceApi';
import '../../styles/pages/admin/AdminEmployees.css';
import { toast } from 'sonner';

export const AdminEmployees = () => {
  const { employees, setEmployees, services, setServices } = useSalonStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [branchFilter, setBranchFilter] = useState('All');

  const [formData, setFormData] = useState({
    name: '', role: '', skills: '', availability: '', branch: 'Both', serviceIds: []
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
      toast.error('Connection to backend failed');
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
        availability: employee.availability || '',
        branch: employee.branch,
        serviceIds: employee.services.map(s => s.id)
      });
    } else {
      setEditingId(null);
      setFormData({ name: '', role: '', skills: '', availability: '', branch: 'Both', serviceIds: [] });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateEmployeeApi(editingId, formData);
        toast.success('Employee updated successfully');
      } else {
        await createEmployee(formData);
        toast.success('Employee created successfully');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      console.error('API Error:', error);
      toast.error(editingId ? 'Failed to update employee' : 'Failed to create employee');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await deleteEmployeeApi(id);
        toast.success('Employee deleted successfully');
        fetchData();
      } catch (error) {
        console.error('Delete error:', error);
        toast.error('Failed to delete employee');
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

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         emp.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBranch = branchFilter === 'All' || emp.branch === branchFilter || emp.branch === 'Both';
    return matchesSearch && matchesBranch;
  });

  return (
    <div className="admin-employees-wrapper">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">Employees Management</h2>
          <p className="small text-muted mb-0">Manage salon professionals, roles, and assigned services.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="btn admin-employees-btn-add"
        >
          <Plus size={20} /> Add Employee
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
                  placeholder="Search by name or role..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-6 d-flex justify-content-md-end">
              <div className="d-flex align-items-center gap-2">
                <Filter size={18} className="text-muted" />
                <select 
                  className="form-select form-select-sm admin-employees-select"
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                >
                  <option value="All">All Branches</option>
                  <option value="Men">Man Saloon</option>
                  <option value="Women">Women Saloon</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr className="admin-employees-table-header">
                <th className="px-4 py-3 border-0">Professional</th>
                <th className="px-4 py-3 border-0">Role & Branch</th>
                <th className="px-4 py-3 border-0">Skills</th>
                <th className="px-4 py-3 border-0">Assigned Services</th>
                <th className="px-4 py-3 border-0 text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-5 text-center">
                    <div className="d-flex align-items-center justify-content-center gap-2 text-muted">
                      <Loader2 className="animate-spin" size={20} />
                      Loading professionals...
                    </div>
                  </td>
                </tr>
              ) : filteredEmployees.map(emp => (
                <tr key={emp.id}>
                  <td className="px-4 py-3">
                    <div className="d-flex align-items-center gap-3">
                      <div className="admin-employees-avatar">
                        {emp.name.charAt(0)}
                      </div>
                      <div>
                        <div className="fw-bold text-dark">{emp.name}</div>
                        <div className="admin-employees-subtext">{emp.availability || 'Full-time'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="small fw-medium text-dark">{emp.role}</div>
                    <span className={`badge admin-employees-badge ${emp.branch.toUpperCase()}`}>
                      {emp.branch === 'Both' ? 'Unisex' : emp.branch}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="admin-employees-skills-text">
                      {emp.skills || 'General Salon Services'}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="d-flex flex-wrap gap-1">
                      {emp.services.slice(0, 2).map(s => (
                        <span key={s.id} className="admin-employees-service-tag">
                          {s.name}
                        </span>
                      ))}
                      {emp.services.length > 2 && (
                        <span className="admin-employees-service-tag count">
                          +{emp.services.length - 2} more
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
              {!isLoading && filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-5 text-center text-muted fst-italic">
                    {searchTerm || branchFilter !== 'All' ? 'No results match your filters.' : 'No professionals found. Add your first employee.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="admin-employees-modal-overlay">
          <div className="admin-employees-modal-card">
            <div className="admin-employees-modal-header">
              <h3 className="h5 fw-bold text-dark mb-0">{editingId ? 'Edit Professional' : 'Add New Professional'}</h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="btn-close"
              />
            </div>
            <form onSubmit={handleSubmit} className="admin-employees-modal-body">
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="admin-employees-form-label">Full Name</label>
                  <input 
                    type="text" required 
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                    className="form-control admin-employees-input"
                    placeholder="e.g. John Doe"
                  />
                </div>
                <div className="col-md-6">
                  <label className="admin-employees-form-label">Role</label>
                  <input 
                    type="text" required 
                    value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}
                    className="form-control admin-employees-input"
                    placeholder="e.g. Senior Stylist"
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="admin-employees-form-label">Availability</label>
                  <input 
                    type="text" 
                    value={formData.availability} onChange={e => setFormData({...formData, availability: e.target.value})}
                    className="form-control admin-employees-input"
                    placeholder="e.g. Mon-Fri, 9AM-6PM"
                  />
                </div>
                <div className="col-md-6">
                  <label className="admin-employees-form-label">Branch</label>
                  <select 
                    value={formData.branch} onChange={e => setFormData({...formData, branch: e.target.value})}
                    className="form-select admin-employees-input"
                  >
                    <option value="Both">Both Branches</option>
                    <option value="Men">Man Saloon Only</option>
                    <option value="Women">Women Saloon Only</option>
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label className="admin-employees-form-label">Skills</label>
                <textarea 
                  rows="2"
                  value={formData.skills} onChange={e => setFormData({...formData, skills: e.target.value})}
                  className="form-control admin-employees-input"
                  placeholder="e.g. Haircut, Coloring..."
                />
              </div>

              <div className="mb-4">
                <label className="admin-employees-form-label d-block mb-2">Assign Services</label>
                <div className="admin-employees-services-grid">
                  <div className="row g-2">
                    {services.filter(s => formData.branch === 'Both' || s.branch === formData.branch || s.branch === 'Both').map(service => (
                      <div key={service.id} className="col-md-6">
                        <div 
                          className={`admin-employees-service-item ${formData.serviceIds.includes(service.id) ? 'active' : ''}`}
                          onClick={() => toggleService(service.id)}
                        >
                          <span className="name">{service.name}</span>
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
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn admin-employees-btn-submit flex-grow-1"
                >
                  <Check size={20} className="me-1" /> {editingId ? 'Save Changes' : 'Add Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
