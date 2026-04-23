import React, { useState, useEffect } from 'react';
import { Clock, Info, Plus, Calendar as CalendarIcon, Trash2, X, Loader2, Edit3, PlusCircle } from 'lucide-react';
import { getAllRegularSchedules, getOverrides, createOverride, deleteOverride, updateRegularScheduleForBranch } from '../../api/scheduleApi';
import { format, parse } from 'date-fns';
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
    } catch (error) {
      console.error("Failed to add override:", error);
      alert("Failed to add override. Please check your inputs.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteOverride = async (id) => {
    if (window.confirm("Are you sure you want to delete this schedule exception?")) {
      try {
        await deleteOverride(id);
        fetchData();
      } catch (error) {
        console.error("Failed to delete override:", error);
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
    } catch (error) {
      console.error("Failed to update routine:", error);
      alert("Failed to update routine. Please check your inputs.");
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
    <div className="d-grid gap-4">
       <div className="d-flex justify-content-between align-items-center">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">Schedules Configuration</h2>
          <p className="small text-muted mb-0">Manage working hours for salon branches.</p>
        </div>
        <button 
          onClick={() => setShowOverrideModal(true)}
          className="btn btn-dark rounded-3 px-4 d-flex align-items-center gap-2 fw-bold"
        >
          <Plus size={18} /> Add Exception
        </button>
      </div>

      <div className="alert border rounded-4 p-4 d-flex gap-3 align-items-start shadow-sm schedules-alert">
        <Info className="flex-shrink-0 mt-1 schedules-info-icon" size={20} />
        <div className="small text-dark lh-base">
          <strong className="d-block mb-1 schedules-note-title">Dynamic Scheduling Active:</strong>
          The booking page will automatically reflect the schedules defined below. You can add specific date exceptions (like closing early or taking a day off) using the "Add Exception" button.
        </div>
      </div>

      <div className="row g-4 mb-4">
        {/* Men's Salon Card */}
        <div className="col-md-6">
          <div className="card h-100 rounded-4 border shadow-sm p-4 bg-white position-relative overflow-hidden">
            <div className="schedules-clock-bg">
               <Clock size={120} />
            </div>
            
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3 className="h5 fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                <span className="rounded-3 d-flex align-items-center justify-content-center fw-bold text-white shadow-sm branch-letter-box branch-letter-men">M</span>
                Men's Salon Schedule
              </h3>
              <button onClick={() => handleOpenRoutineModal('Men')} className="btn btn-sm btn-outline-dark d-flex align-items-center gap-1 rounded-pill px-3 fw-bold">
                <Edit3 size={14} /> Edit Routine
              </button>
            </div>
            
            <div className="d-grid gap-3">
              {menShifts.length > 0 ? menShifts.map((shift, idx) => (
                <div key={idx} className="card border-light rounded-3 p-3 transition-hover shift-card-men shadow-none">
                   <div className="d-flex align-items-center justify-content-between mb-0">
                      <div className="d-flex align-items-center gap-3">
                         <div className="rounded-circle bg-white p-2 border shadow-sm text-muted">
                            <Clock size={18} />
                         </div>
                         <div>
                           <p className="small fw-bold text-dark mb-0">{shift.shiftName || `Shift ${idx + 1}`}</p>
                           <p className="x-small text-muted mb-0">Everyday</p>
                         </div>
                      </div>
                      <div className="fw-bold text-dark small px-3 py-1 rounded-pill border time-pill-admin">
                        {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                      </div>
                   </div>
                </div>
              )) : (
                <p className="small text-muted">No regular shifts defined.</p>
              )}
            </div>
          </div>
        </div>

        {/* Women's Salon Card */}
        <div className="col-md-6">
          <div className="card h-100 rounded-4 border shadow-sm p-4 bg-white position-relative overflow-hidden" style={{ borderColor: '#fef3c7' }}>
             <div className="schedules-clock-bg schedules-clock-bg-women">
               <Clock size={120} />
            </div>
            
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3 className="h5 fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                <span className="rounded-3 d-flex align-items-center justify-content-center fw-bold text-white shadow-sm branch-letter-box branch-letter-women">W</span>
                Women's Salon Schedule
              </h3>
              <button onClick={() => handleOpenRoutineModal('Women')} className="btn btn-sm btn-outline-dark d-flex align-items-center gap-1 rounded-pill px-3 fw-bold">
                <Edit3 size={14} /> Edit Routine
              </button>
            </div>
            
            <div className="d-grid gap-3">
              {womenShifts.length > 0 ? womenShifts.map((shift, idx) => (
                <div key={idx} className="card rounded-3 p-3 transition-hover shift-card-women shadow-none">
                   <div className="d-flex align-items-center justify-content-between mb-0">
                      <div className="d-flex align-items-center gap-3">
                         <div className="rounded-circle bg-white p-2 border shadow-sm shift-icon-women">
                            <Clock size={18} />
                         </div>
                         <div>
                           <p className="small fw-bold text-dark mb-0">{shift.shiftName || `Shift ${idx + 1}`}</p>
                           <p className="x-small text-muted mb-0">Everyday</p>
                         </div>
                      </div>
                      <div className="fw-bold small px-3 py-1 rounded-pill border time-pill-admin time-pill-women">
                         {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                      </div>
                   </div>
                </div>
              )) : (
                <p className="small text-muted">No regular shifts defined.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Date Exceptions Section */}
      <div className="card border rounded-4 shadow-sm bg-white overflow-hidden">
        <div className="card-header bg-white border-bottom p-4">
          <h3 className="h5 fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <CalendarIcon size={20} className="text-danger" /> Schedule Exceptions
          </h3>
          <p className="small text-muted mb-0 mt-1">Specific dates where the regular schedule is overridden.</p>
        </div>
        <div className="card-body p-0">
          {overrides.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="px-4 py-3 small text-muted text-uppercase fw-bold border-0">Date</th>
                    <th className="px-4 py-3 small text-muted text-uppercase fw-bold border-0">Branch</th>
                    <th className="px-4 py-3 small text-muted text-uppercase fw-bold border-0">Status</th>
                    <th className="px-4 py-3 small text-muted text-uppercase fw-bold border-0">Hours</th>
                    <th className="px-4 py-3 small text-muted text-uppercase fw-bold border-0 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {overrides.map(override => (
                    <tr key={override.id}>
                      <td className="px-4 py-3 fw-bold">{format(parse(override.overrideDate, 'yyyy-MM-dd', new Date()), 'MMM dd, yyyy')}</td>
                      <td className="px-4 py-3">
                        <span className={`badge ${override.branchName === 'Men' ? 'bg-primary' : 'bg-warning text-dark'}`}>
                          {override.branchName}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {override.isClosed ? (
                          <span className="badge bg-danger">Closed completely</span>
                        ) : (
                          <span className="badge bg-success">Custom Shifts</span>
                        )}
                      </td>
                      <td className="px-4 py-3 small text-muted">
                        {override.isClosed ? '-' : override.shifts?.map(s => `${formatTime(s.startTime)} - ${formatTime(s.endTime)}`).join(', ')}
                      </td>
                      <td className="px-4 py-3 text-end">
                        <button onClick={() => handleDeleteOverride(override.id)} className="btn btn-sm btn-outline-danger border-0">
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
              <CalendarIcon size={48} className="text-muted opacity-25 mb-3 mx-auto" />
              <p className="text-muted fw-bold mb-0">No exceptions found</p>
              <p className="small text-muted">The regular schedule will apply to all dates.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Exception Modal */}
      {showOverrideModal && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
          <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1050 }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content rounded-4 border-0 shadow">
                <div className="modal-header border-bottom p-4">
                  <h5 className="modal-title fw-bold">Add Schedule Exception</h5>
                  <button type="button" className="btn-close" onClick={() => setShowOverrideModal(false)}></button>
                </div>
                <form onSubmit={handleAddOverride}>
                  <div className="modal-body p-4">
                    <div className="mb-3">
                      <label className="form-label small fw-bold">Branch</label>
                      <select 
                        className="form-select rounded-3" 
                        value={overrideForm.branch}
                        onChange={(e) => setOverrideForm({...overrideForm, branch: e.target.value})}
                      >
                        <option value="Men">Men's Salon</option>
                        <option value="Women">Women's Salon</option>
                      </select>
                    </div>
                    <div className="mb-3">
                      <label className="form-label small fw-bold">Specific Date</label>
                      <input 
                        type="date" 
                        className="form-control rounded-3" 
                        value={overrideForm.specificDate}
                        onChange={(e) => setOverrideForm({...overrideForm, specificDate: e.target.value})}
                        min={format(new Date(), 'yyyy-MM-dd')}
                        required
                      />
                    </div>
                    <div className="mb-4">
                      <div className="form-check form-switch d-flex align-items-center gap-2">
                        <input 
                          className="form-check-input" 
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
                      <div className="row g-3 p-3 bg-light rounded-3 border">
                        <div className="col-12"><p className="small fw-bold mb-0">Custom Shift Times</p></div>
                        <div className="col-6">
                          <label className="form-label x-small text-muted mb-1">Start Time</label>
                          <input 
                            type="time" 
                            className="form-control form-control-sm"
                            value={overrideForm.startTime}
                            onChange={(e) => setOverrideForm({...overrideForm, startTime: e.target.value})}
                            required={!overrideForm.isClosed}
                          />
                        </div>
                        <div className="col-6">
                          <label className="form-label x-small text-muted mb-1">End Time</label>
                          <input 
                            type="time" 
                            className="form-control form-control-sm"
                            value={overrideForm.endTime}
                            onChange={(e) => setOverrideForm({...overrideForm, endTime: e.target.value})}
                            required={!overrideForm.isClosed}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="modal-footer p-4 border-top">
                    <button type="button" className="btn btn-light rounded-3" onClick={() => setShowOverrideModal(false)}>Cancel</button>
                    <button type="submit" className="btn btn-dark rounded-3 px-4" disabled={isSubmitting}>
                      {isSubmitting ? 'Saving...' : 'Save Exception'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Edit Routine Modal */}
      {showRoutineModal && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
          <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1050 }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content rounded-4 border-0 shadow">
                <div className="modal-header border-bottom p-4">
                  <h5 className="modal-title fw-bold">Edit Routine - {editingBranch}'s Salon</h5>
                  <button type="button" className="btn-close" onClick={() => setShowRoutineModal(false)}></button>
                </div>
                <form onSubmit={handleUpdateRoutine}>
                  <div className="modal-body p-4">
                    <p className="small text-muted mb-4">
                      These shifts will apply to every day of the week by default.
                    </p>

                    <div className="d-grid gap-3 mb-4">
                      {routineShifts.map((shift, idx) => (
                        <div key={idx} className="p-3 bg-light rounded-3 border position-relative">
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <input 
                              type="text"
                              className="form-control form-control-sm w-50 fw-bold border-0 bg-transparent p-0"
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
                              className="btn btn-sm btn-link text-danger p-0"
                            >
                              <X size={16} />
                            </button>
                          </div>
                          <div className="row g-2">
                            <div className="col-6">
                              <label className="form-label x-small text-muted mb-1">Start Time</label>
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
                              <label className="form-label x-small text-muted mb-1">End Time</label>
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
                      className="btn btn-outline-dark w-100 rounded-3 d-flex align-items-center justify-content-center gap-2 border-dashed py-3"
                    >
                      <PlusCircle size={18} /> Add New Shift
                    </button>
                  </div>
                  <div className="modal-footer p-4 border-top">
                    <button type="button" className="btn btn-light rounded-3" onClick={() => setShowRoutineModal(false)}>Cancel</button>
                    <button type="submit" className="btn btn-dark rounded-3 px-4" disabled={isSubmitting}>
                      {isSubmitting ? 'Saving...' : 'Save Routine'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
