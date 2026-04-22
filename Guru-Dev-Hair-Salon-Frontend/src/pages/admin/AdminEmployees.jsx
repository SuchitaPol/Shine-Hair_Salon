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
    <div className="d-grid gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">Employees Management</h2>
          <p className="small text-muted mb-0">Manage salon professionals, roles, and assigned services.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="btn btn-dark px-4 py-2 rounded-3 fw-bold d-flex align-items-center gap-2 shadow-sm border-0 btn-add-employee"
        >
          <Plus size={20} /> Add Employee
        </button>
      </div>

      <div className="card rounded-4 border shadow-sm bg-white overflow-hidden">
        <div className="p-3 border-bottom bg-light bg-opacity-50">
          <div className="row g-3">
            <div className="col-md-6">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white border-end-0">
                  <Search size={18} className="text-muted" />
                </span>
                <input 
                  type="text" 
                  className="form-control border-start-0 shadow-none" 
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
                  className="form-select form-select-sm shadow-none w-auto"
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                >
                  <option value="All">All Branches</option>
                  <option value="Men">Men's Salon</option>
                  <option value="Women">Women's Salon</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-header-admin">
              <tr className="text-muted small fw-bold text-uppercase">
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
                      <div className="rounded-circle bg-warning bg-opacity-10 text-warning d-flex align-items-center justify-content-center fw-bold emp-avatar">
                        {emp.name.charAt(0)}
                      </div>
                      <div>
                        <div className="fw-bold text-dark">{emp.name}</div>
                        <div className="x-small text-muted">{emp.availability || 'Full-time'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="small fw-medium text-dark">{emp.role}</div>
                    <span className={`badge rounded-pill x-small fw-bold text-uppercase px-2 py-1 border mt-1 ${
                      emp.branch === 'Men' ? 'badge-service-men' : 
                      emp.branch === 'Women' ? 'badge-service-women' :
                      'badge-service-unisex'
                    }`}>
                      {emp.branch === 'Both' ? 'Unisex' : emp.branch}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="small text-muted text-truncate" style={{ maxWidth: '200px' }}>
                      {emp.skills || 'General Salon Services'}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="d-flex flex-wrap gap-1">
                      {emp.services.slice(0, 2).map(s => (
                        <span key={s.id} className="badge bg-light text-dark border fw-normal x-small">
                          {s.name}
                        </span>
                      ))}
                      {emp.services.length > 2 && (
                        <span className="badge bg-light text-muted border fw-normal x-small">
                          +{emp.services.length - 2} more
                        </span>
                      )}
                      {emp.services.length === 0 && (
                        <span className="text-muted x-small fst-italic">None assigned</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-end">
                    <div className="d-flex align-items-center justify-content-end gap-1">
                      <button 
                        onClick={() => handleOpenModal(emp)}
                        className="btn btn-link text-muted p-2 rounded-3 shadow-none border-0 btn-action-edit"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(emp.id)}
                        className="btn btn-link text-muted p-2 rounded-3 shadow-none border-0 btn-action-delete"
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
        <div className="position-fixed top-0 start-0 w-100 h-100 bg-black bg-opacity-50 d-flex align-items-center justify-content-center p-3" style={{ zIndex: 1060 }}>
          <div className="card rounded-4 border-0 shadow-lg w-100 fade-in" style={{ maxWidth: '600px', maxH: '90vh' }}>
            <div className="card-header bg-white border-bottom p-4 d-flex justify-content-between align-items-center">
              <h3 className="h5 fw-bold text-dark mb-0">{editingId ? 'Edit Professional' : 'Add New Professional'}</h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="btn btn-link text-muted p-0 shadow-none border-0"
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="overflow-auto" style={{ maxHeight: 'calc(90vh - 100px)' }}>
              <div className="card-body p-4 d-grid gap-3">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-muted text-uppercase">Full Name</label>
                    <input 
                      type="text" required 
                      value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                      className="form-control border-light bg-light rounded-3 shadow-none p-2"
                      placeholder="e.g. John Doe"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-muted text-uppercase">Role</label>
                    <input 
                      type="text" required 
                      value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}
                      className="form-control border-light bg-light rounded-3 shadow-none p-2"
                      placeholder="e.g. Senior Stylist"
                    />
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-muted text-uppercase">Availability</label>
                    <input 
                      type="text" 
                      value={formData.availability} onChange={e => setFormData({...formData, availability: e.target.value})}
                      className="form-control border-light bg-light rounded-3 shadow-none p-2"
                      placeholder="e.g. Mon-Fri, 9AM-6PM"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-muted text-uppercase">Branch</label>
                    <select 
                      value={formData.branch} onChange={e => setFormData({...formData, branch: e.target.value})}
                      className="form-select border-light bg-light rounded-3 shadow-none p-2"
                    >
                      <option value="Both">Both Branches</option>
                      <option value="Men">Men's Salon Only</option>
                      <option value="Women">Women's Salon Only</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="form-label small fw-bold text-muted text-uppercase">Skills</label>
                  <textarea 
                    rows="2"
                    value={formData.skills} onChange={e => setFormData({...formData, skills: e.target.value})}
                    className="form-control border-light bg-light rounded-3 shadow-none p-2"
                    placeholder="e.g. Haircut, Coloring, Beard Styling..."
                  />
                </div>

                <div>
                  <label className="form-label small fw-bold text-muted text-uppercase d-block mb-2">Assign Services</label>
                  <div className="bg-light rounded-4 p-3 border overflow-auto" style={{ maxHeight: '200px' }}>
                    <div className="row g-2">
                      {services.filter(s => formData.branch === 'Both' || s.branch === formData.branch || s.branch === 'Both').map(service => (
                        <div key={service.id} className="col-md-6">
                          <div 
                            className={`p-2 rounded-3 border transition-all cursor-pointer d-flex align-items-center justify-content-between ${
                              formData.serviceIds.includes(service.id) 
                                ? 'bg-white border-warning shadow-sm' 
                                : 'bg-transparent border-light'
                            }`}
                            onClick={() => toggleService(service.id)}
                          >
                            <span className="small text-dark text-truncate me-2">{service.name}</span>
                            {formData.serviceIds.includes(service.id) ? (
                              <Check size={14} className="text-warning flex-shrink-0" />
                            ) : (
                              <div className="rounded-circle border flex-shrink-0" style={{ width: '14px', height: '14px' }}></div>
                            )}
                          </div>
                        </div>
                      ))}
                      {services.length === 0 && (
                        <div className="col-12 text-center py-3 text-muted small fst-italic">
                          No services found for this branch.
                        </div>
                      )}
                    </div>
                  </div>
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
                    className="flex-grow-1 btn btn-dark rounded-3 fw-bold py-2 d-flex align-items-center justify-content-center gap-2 border-0 shadow-none"
                  >
                    <Check size={20} /> {editingId ? 'Save Changes' : 'Add Employee'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
