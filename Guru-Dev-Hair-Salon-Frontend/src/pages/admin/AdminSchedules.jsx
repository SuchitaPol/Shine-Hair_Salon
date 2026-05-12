import React, { useState, useEffect } from 'react';
import { Clock, Info, Plus, Calendar as CalendarIcon, Trash2, X, Loader2, Edit3, PlusCircle } from 'lucide-react';
import { getAllRegularSchedules, getOverrides, createOverride, deleteOverride, updateRegularScheduleForBranch } from '../../api/scheduleApi';
import { format, parse } from 'date-fns';
import Swal from 'sweetalert2';
import '../../styles/pages/admin/AdminSchedules.css';

export const AdminSchedules = () => {
  const [regularSchedules, setRegularSchedules] = useState([]);
  const [overrides, setOverrides] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal states
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [showRoutineModal, setShowRoutineModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState('Men');
  const [routineShifts, setRoutineShifts] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Override form state
  const [overrideForm, setOverrideForm] = useState({
    branch: 'Men',
    specificDate: format(new Date(), 'yyyy-MM-dd'),
    isClosed: true,
    startTime: '09:00',
    endTime: '12:00'
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [regularRes, overridesRes] = await Promise.all([
        getAllRegularSchedules(),
        getOverrides()
      ]);
      setRegularSchedules(regularRes);
      setOverrides(overridesRes);
    } catch (error) {
      console.error("Failed to fetch schedules:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddOverride = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        branchName: overrideForm.branch,
        overrideDate: overrideForm.specificDate,
        isClosed: overrideForm.isClosed,
        shifts: overrideForm.isClosed ? [] : [
          { shiftName: 'Custom', startTime: overrideForm.startTime + ':00', endTime: overrideForm.endTime + ':00' }
        ]
      };
      await createOverride(payload);
      setShowOverrideModal(false);
      fetchData(); // refresh list
      Swal.fire({
        title: 'Success!',
        text: 'Schedule exception added successfully',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });
    } catch (error) {
      console.error("Failed to add override:", error);
      Swal.fire({
        title: 'Error!',
        text: 'Failed to add override. Please check your inputs.',
        icon: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteOverride = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "Are you sure you want to delete this schedule exception?",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        await deleteOverride(id);
        fetchData();
        Swal.fire(
          'Deleted!',
          'Schedule exception has been deleted.',
          'success'
        );
      } catch (error) {
        console.error("Failed to delete override:", error);
        Swal.fire(
          'Error!',
          'Failed to delete override.',
          'error'
        );
      }
    }
  };

  // Helper to get shifts for a branch (assuming day 1 for regular display as they are currently uniform)
  const getBranchShifts = (branch) => {
    const schedule = regularSchedules.find(s => s.branchName === branch && s.dayOfWeek === 1);
    if (!schedule || schedule.isClosed || !schedule.shifts) return [];
    return schedule.shifts;
  };

  const handleOpenRoutineModal = (branch) => {
    setEditingBranch(branch);
    const shifts = getBranchShifts(branch).map(s => ({ 
      shiftName: s.shiftName || '',
      startTime: s.startTime.substring(0,5), 
      endTime: s.endTime.substring(0,5) 
    }));
    setRoutineShifts(shifts);
    setShowRoutineModal(true);
  };

  const handleUpdateRoutine = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = routineShifts.map(s => ({ 
        shiftName: s.shiftName || '', 
        startTime: s.startTime + ':00', 
        endTime: s.endTime + ':00' 
      }));
      await updateRegularScheduleForBranch(editingBranch, payload);
      setShowRoutineModal(false);
      fetchData();
      Swal.fire({
        title: 'Success!',
        text: 'Routine updated successfully',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });
    } catch (error) {
      console.error("Failed to update routine:", error);
      Swal.fire({
        title: 'Error!',
        text: 'Failed to update routine. Please check your inputs.',
        icon: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    const date = new Date(`1970-01-01T${timeString}`);
    return format(date, 'h:mm a');
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <Loader2 size={32} className="animate-spin text-muted" />
      </div>
    );
  }

  const menShifts = getBranchShifts('Men');
  const womenShifts = getBranchShifts('Women');

  return (
    <div className="admin-schedules-wrapper">
       <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">Schedule Exceptions</h2>
          <p className="small text-muted mb-0">Manage temporary closures or custom hours for specific dates.</p>
        </div>
        <button 
          onClick={() => setShowOverrideModal(true)}
          className="btn admin-schedules-btn-add"
        >
          <Plus size={18} /> Add Exception
        </button>
      </div>

      <div className="admin-schedules-alert">
        <Info className="flex-shrink-0" size={20} />
        <div className="small lh-base">
          <strong className="d-block mb-1">Dynamic Scheduling Active:</strong>
          Use this page to add specific date exceptions (like closing early or taking a day off). The regular salon hours are managed by the system, and these overrides will take priority on the selected dates.
        </div>
      </div>

      {/* Date Exceptions Section */}
      <div className="admin-schedules-exceptions-card">
        <div className="admin-schedules-exceptions-header">
          <h3 className="h5 fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <CalendarIcon size={20} className="text-danger" /> Current Overrides
          </h3>
          <p className="small text-muted mb-0 mt-1">List of all active and upcoming schedule modifications.</p>
        </div>
        <div className="p-0">
          {overrides.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="admin-schedules-table-head">
                  <tr>
                    <th className="px-4 py-3 border-0">Date</th>
                    <th className="px-4 py-3 border-0">Branch</th>
                    <th className="px-4 py-3 border-0">Status</th>
                    <th className="px-4 py-3 border-0">Hours</th>
                    <th className="px-4 py-3 border-0 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {overrides.map(override => (
                    <tr key={override.id}>
                      <td className="px-4 py-3 fw-bold">{format(parse(override.overrideDate, 'yyyy-MM-dd', new Date()), 'MMM dd, yyyy')}</td>
                      <td className="px-4 py-3">
                        <span className={`badge admin-schedules-branch-badge ${override.branchName.toUpperCase()}`}>
                          {override.branchName}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {override.isClosed ? (
                          <span className="badge bg-danger">Closed</span>
                        ) : (
                          <span className="badge bg-success">Custom</span>
                        )}
                      </td>
                      <td className="px-4 py-3 small text-muted">
                        {override.isClosed ? '-' : override.shifts?.map(s => `${formatTime(s.startTime)} - ${formatTime(s.endTime)}`).join(', ')}
                      </td>
                      <td className="px-4 py-3 text-end">
                        <button onClick={() => handleDeleteOverride(override.id)} className="btn btn-sm text-danger border-0">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-5 text-center">
              <CalendarIcon size={48} className="text-muted opacity-25 mb-3" />
              <p className="text-muted fw-bold mb-0">No exceptions found</p>
              <p className="small text-muted">The regular schedule will apply to all dates.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Exception Modal */}
      {showOverrideModal && (
        <div className="admin-schedules-modal-overlay">
          <div className="admin-schedules-modal-card">
            <div className="admin-schedules-modal-header">
              <h5 className="modal-title fw-bold">Add Schedule Exception</h5>
              <button type="button" className="btn-close" onClick={() => setShowOverrideModal(false)}></button>
            </div>
            <form onSubmit={handleAddOverride}>
              <div className="admin-schedules-modal-body">
                <div className="mb-3">
                  <label className="admin-schedules-form-label">Branch</label>
                  <select 
                    className="form-select admin-schedules-input" 
                    value={overrideForm.branch}
                    onChange={(e) => setOverrideForm({...overrideForm, branch: e.target.value})}
                  >
                    <option value="Men">Men's Salon</option>
                    <option value="Women">Women's Salon</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="admin-schedules-form-label">Specific Date</label>
                  <input 
                    type="date" 
                    className="form-control admin-schedules-input" 
                    value={overrideForm.specificDate}
                    onChange={(e) => setOverrideForm({...overrideForm, specificDate: e.target.value})}
                    min={format(new Date(), 'yyyy-MM-dd')}
                    required
                  />
                </div>
                <div className="mb-4">
                  <div className="form-check form-switch d-flex align-items-center gap-2">
                    <input 
                      className="form-check-input admin-schedules-switch" 
                      type="checkbox" 
                      role="switch" 
                      id="isClosedSwitch"
                      checked={overrideForm.isClosed}
                      onChange={(e) => setOverrideForm({...overrideForm, isClosed: e.target.checked})}
                    />
                    <label className="form-check-label fw-bold mb-0" htmlFor="isClosedSwitch">
                      Shop is completely closed
                    </label>
                  </div>
                </div>

                {!overrideForm.isClosed && (
                  <div className="admin-schedules-custom-times">
                    <div className="row g-3">
                      <div className="col-12"><p className="small fw-bold mb-0">Custom Shift Times</p></div>
                      <div className="col-6">
                        <label className="admin-schedules-form-label-small">Start Time</label>
                        <input 
                          type="time" 
                          className="form-control form-control-sm"
                          value={overrideForm.startTime}
                          onChange={(e) => setOverrideForm({...overrideForm, startTime: e.target.value})}
                          required={!overrideForm.isClosed}
                        />
                      </div>
                      <div className="col-6">
                        <label className="admin-schedules-form-label-small">End Time</label>
                        <input 
                          type="time" 
                          className="form-control form-control-sm"
                          value={overrideForm.endTime}
                          onChange={(e) => setOverrideForm({...overrideForm, endTime: e.target.value})}
                          required={!overrideForm.isClosed}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="admin-schedules-modal-footer">
                <button type="button" className="btn admin-schedules-btn-cancel" onClick={() => setShowOverrideModal(false)}>Cancel</button>
                <button type="submit" className="btn admin-schedules-btn-confirm" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save Exception'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Routine Modal */}
      {showRoutineModal && (
        <div className="admin-schedules-modal-overlay">
          <div className="admin-schedules-modal-card">
            <div className="admin-schedules-modal-header">
              <h5 className="modal-title fw-bold">Edit Routine - {editingBranch}'s Salon</h5>
              <button type="button" className="btn-close" onClick={() => setShowRoutineModal(false)}></button>
            </div>
            <form onSubmit={handleUpdateRoutine}>
              <div className="admin-schedules-modal-body">
                <p className="small text-muted mb-4">
                  These shifts will apply to every day of the week by default.
                </p>

                <div className="d-grid gap-3 mb-4">
                  {routineShifts.map((shift, idx) => (
                    <div key={idx} className="admin-schedules-routine-item">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <input 
                          type="text"
                          className="admin-schedules-shift-name-input"
                          value={shift.shiftName || `Shift ${idx + 1}`}
                          onChange={(e) => {
                            const newShifts = [...routineShifts];
                            newShifts[idx].shiftName = e.target.value;
                            setRoutineShifts(newShifts);
                          }}
                          placeholder="Shift Name"
                        />
                        <button 
                          type="button" 
                          onClick={() => {
                            const newShifts = [...routineShifts];
                            newShifts.splice(idx, 1);
                            setRoutineShifts(newShifts);
                          }}
                          className="btn btn-sm text-danger p-0"
                        >
                          <X size={16} />
                        </button>
                      </div>
                      <div className="row g-2">
                        <div className="col-6">
                          <label className="admin-schedules-form-label-small">Start Time</label>
                          <input 
                            type="time" 
                            className="form-control form-control-sm"
                            value={shift.startTime}
                            onChange={(e) => {
                              const newShifts = [...routineShifts];
                              newShifts[idx].startTime = e.target.value;
                              setRoutineShifts(newShifts);
                            }}
                            required
                          />
                        </div>
                        <div className="col-6">
                          <label className="admin-schedules-form-label-small">End Time</label>
                          <input 
                            type="time" 
                            className="form-control form-control-sm"
                            value={shift.endTime}
                            onChange={(e) => {
                              const newShifts = [...routineShifts];
                              newShifts[idx].endTime = e.target.value;
                              setRoutineShifts(newShifts);
                            }}
                            required
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button 
                  type="button"
                  onClick={() => setRoutineShifts([...routineShifts, { startTime: '09:00', endTime: '17:00' }])}
                  className="btn admin-schedules-btn-add-shift"
                >
                  <PlusCircle size={18} className="me-2" /> Add New Shift
                </button>
              </div>
              <div className="admin-schedules-modal-footer">
                <button type="button" className="btn admin-schedules-btn-cancel" onClick={() => setShowRoutineModal(false)}>Cancel</button>
                <button type="submit" className="btn admin-schedules-btn-confirm" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save Routine'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
