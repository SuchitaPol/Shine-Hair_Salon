import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, Info, Plus, Calendar as CalendarIcon, Trash2, X, Loader2, Edit3, PlusCircle } from 'lucide-react';
import { getAllRegularSchedules, getOverrides, createOverride, deleteOverride, updateRegularScheduleForBranch } from '../../api/scheduleApi';
import { format, parse } from 'date-fns';
import Swal from 'sweetalert2';
import '../../styles/pages/admin/AdminSchedules.css';

export const AdminSchedules = () => {
  const { t } = useTranslation();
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
        title: t('admin.services.serverError'),
        text: t('admin.schedules.toast.addOverrideFailed'),
        icon: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteOverride = async (id) => {
    if (window.confirm(t('admin.schedules.toast.deleteConfirm'))) {
      try {
        await deleteOverride(id);
        fetchData();
        Swal.fire({
          title: t('common.confirm'),
          text: t('admin.schedules.toast.deleted') || 'Schedule exception has been deleted.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      } catch (error) {
        console.error("Failed to delete override:", error);
        Swal.fire({
          title: t('admin.services.serverError'),
          text: t('admin.schedules.toast.deleteFailed') || 'Failed to delete override.',
          icon: 'error'
        });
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
        title: t('admin.services.serverError'),
        text: t('admin.schedules.toast.updateRoutineFailed'),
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
          <h2 className="h4 fw-bold text-dark mb-1">{t('admin.schedules.title')}</h2>
          <p className="small text-muted mb-0">{t('admin.schedules.subtitle')}</p>
        </div>
        <button 
          onClick={() => setShowOverrideModal(true)}
          className="btn admin-schedules-btn-add"
        >
          <Plus size={18} /> {t('admin.schedules.addException')}
        </button>
      </div>

      <div className="admin-schedules-alert">
        <Info className="flex-shrink-0" size={20} />
        <div className="small lh-base">
          <strong className="d-block mb-1">{t('admin.schedules.dynamicActive')}</strong>
          {t('admin.schedules.dynamicDesc')}
        </div>
      </div>

      {/* Regular Routine Section */}
      <div className="row g-4 mb-5">
        <div className="col-lg-6">
          <div className="admin-schedules-card">
            <div className="d-flex justify-content-between align-items-start mb-4">
              <div className="d-flex align-items-center gap-3">
                <div className="admin-schedules-branch-letter men">M</div>
                <div>
                  <h3 className="h6 fw-black text-dark mb-1 uppercase letter-spacing-1">{t('admin.services.mensSalon')}</h3>
                  <p className="x-small text-muted mb-0 uppercase fw-bold">{t('admin.schedules.standardHours')}</p>
                </div>
              </div>
              <button onClick={() => handleOpenRoutineModal('Men')} className="btn admin-schedules-btn-edit">
                <Edit3 size={14} className="me-1" /> {t('common.edit')}
              </button>
            </div>
            
            <div className="d-grid gap-2">
              {menShifts.length > 0 ? menShifts.map((shift, idx) => (
                <div key={idx} className="admin-schedules-shift-item d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-3">
                    <div className="admin-schedules-shift-icon">
                      <Clock size={18} />
                    </div>
                    <div>
                      <div className="small fw-bold text-dark">{t(`admin.schedules.${shift.shiftName.toLowerCase()}`, shift.shiftName)}</div>
                    </div>
                  </div>
                  <div className="admin-schedules-time-badge">
                    {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                  </div>
                </div>
              )) : (
                <div className="text-center py-4 bg-light rounded-3 border">
                  <span className="small text-muted">{t('admin.schedules.noShifts')}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="admin-schedules-card women-card">
            <div className="d-flex justify-content-between align-items-start mb-4">
              <div className="d-flex align-items-center gap-3">
                <div className="admin-schedules-branch-letter women">W</div>
                <div>
                  <h3 className="h6 fw-black text-dark mb-1 uppercase letter-spacing-1">{t('admin.services.womensSalon')}</h3>
                  <p className="x-small text-muted mb-0 uppercase fw-bold">{t('admin.schedules.standardHours')}</p>
                </div>
              </div>
              <button onClick={() => handleOpenRoutineModal('Women')} className="btn admin-schedules-btn-edit">
                <Edit3 size={14} className="me-1" /> {t('common.edit')}
              </button>
            </div>
            
            <div className="d-grid gap-2">
              {womenShifts.length > 0 ? womenShifts.map((shift, idx) => (
                <div key={idx} className="admin-schedules-shift-item d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-3">
                    <div className="admin-schedules-shift-icon">
                      <Clock size={18} />
                    </div>
                    <div>
                      <div className="small fw-bold text-dark">{t(`admin.schedules.${shift.shiftName.toLowerCase()}`, shift.shiftName)}</div>
                    </div>
                  </div>
                  <div className="admin-schedules-time-badge">
                    {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                  </div>
                </div>
              )) : (
                <div className="text-center py-4 bg-light rounded-3 border">
                  <span className="small text-muted">{t('admin.schedules.noShifts')}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Date Exceptions Section */}
      <div className="admin-schedules-exceptions-card">
        <div className="admin-schedules-exceptions-header">
          <h3 className="h5 fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <CalendarIcon size={20} className="text-danger" /> {t('admin.schedules.currentOverrides')}
          </h3>
          <p className="small text-muted mb-0 mt-1">{t('admin.schedules.overridesSubtitle')}</p>
        </div>
        <div className="p-0">
          {overrides.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="admin-schedules-table-head">
                  <tr>
                    <th className="px-4 py-3 border-0">{t('admin.schedules.date')}</th>
                    <th className="px-4 py-3 border-0">{t('admin.schedules.branch')}</th>
                    <th className="px-4 py-3 border-0">{t('admin.schedules.status')}</th>
                    <th className="px-4 py-3 border-0">{t('admin.schedules.hours')}</th>
                    <th className="px-4 py-3 border-0 text-end">{t('admin.schedules.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {overrides.map(override => (
                    <tr key={override.id}>
                      <td className="px-4 py-3 fw-bold">{format(parse(override.overrideDate, 'yyyy-MM-dd', new Date()), 'MMM dd, yyyy')}</td>
                      <td className="px-4 py-3">
                        <span className={`badge admin-schedules-branch-badge ${override.branchName.toUpperCase()}`}>
                          {override.branchName === 'Men' ? t('admin.services.mensSalon') : override.branchName === 'Women' ? t('admin.services.womensSalon') : override.branchName}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {override.isClosed ? (
                          <span className="badge bg-danger">{t('admin.schedules.closed')}</span>
                        ) : (
                          <span className="badge bg-success">{t('admin.schedules.custom')}</span>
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
              <p className="text-muted fw-bold mb-0">{t('admin.schedules.noExceptions')}</p>
              <p className="small text-muted">{t('admin.schedules.regularApply')}</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Exception Modal */}
      {showOverrideModal && (
        <div className="admin-schedules-modal-overlay">
          <div className="admin-schedules-modal-card">
            <div className="admin-schedules-modal-header">
              <h5 className="modal-title fw-bold">{t('admin.schedules.addModalTitle')}</h5>
              <button type="button" className="btn-close" onClick={() => setShowOverrideModal(false)}></button>
            </div>
            <form onSubmit={handleAddOverride}>
              <div className="admin-schedules-modal-body">
                <div className="mb-3">
                  <label className="admin-schedules-form-label">{t('admin.schedules.branch')}</label>
                  <select 
                    className="form-select admin-schedules-input" 
                    value={overrideForm.branch}
                    onChange={(e) => setOverrideForm({...overrideForm, branch: e.target.value})}
                  >
                    <option value="Men">{t('admin.services.mensSalon')}</option>
                    <option value="Women">{t('admin.services.womensSalon')}</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="admin-schedules-form-label">{t('admin.schedules.specificDate')}</label>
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
                      {t('admin.schedules.shopClosed')}
                    </label>
                  </div>
                </div>

                {!overrideForm.isClosed && (
                  <div className="admin-schedules-custom-times">
                    <div className="row g-3">
                      <div className="col-12"><p className="small fw-bold mb-0">{t('admin.schedules.customTimes')}</p></div>
                      <div className="col-6">
                        <label className="admin-schedules-form-label-small">{t('admin.schedules.startTime')}</label>
                        <input 
                          type="time" 
                          className="form-control form-control-sm"
                          value={overrideForm.startTime}
                          onChange={(e) => setOverrideForm({...overrideForm, startTime: e.target.value})}
                          required={!overrideForm.isClosed}
                        />
                      </div>
                      <div className="col-6">
                        <label className="admin-schedules-form-label-small">{t('admin.schedules.endTime')}</label>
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
                <button type="button" className="btn admin-schedules-btn-cancel" onClick={() => setShowOverrideModal(false)}>{t('common.cancel')}</button>
                <button type="submit" className="btn admin-schedules-btn-confirm" disabled={isSubmitting}>
                  {isSubmitting ? t('admin.services.saving') : t('admin.schedules.saveException')}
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
              <h5 className="modal-title fw-bold">
                {t('admin.schedules.editRoutineTitle', { 
                  branch: editingBranch === 'Men' ? t('admin.services.mensSalon') : t('admin.services.womensSalon') 
                })}
              </h5>
              <button type="button" className="btn-close" onClick={() => setShowRoutineModal(false)}></button>
            </div>
            <form onSubmit={handleUpdateRoutine}>
              <div className="admin-schedules-modal-body">
                <p className="small text-muted mb-4">
                  {t('admin.schedules.routineDesc')}
                </p>

                <div className="admin-schedules-routine-list mb-4">
                  {routineShifts.map((shift, idx) => (
                    <div key={idx} className="admin-schedules-routine-item-compact">
                      <div className="row g-3 align-items-center">
                        <div className="col-md-5">
                          <div className="admin-schedules-input-wrapper">
                            <label className="admin-schedules-label-mini">{t('admin.schedules.shiftName')}</label>
                            <input 
                              type="text"
                              className="admin-schedules-shift-name-input-compact"
                              value={shift.shiftName || `${t('admin.schedules.shift')} ${idx + 1}`}
                              onChange={(e) => {
                                const newShifts = [...routineShifts];
                                newShifts[idx].shiftName = e.target.value;
                                setRoutineShifts(newShifts);
                              }}
                            />
                          </div>
                        </div>
                        <div className="col-md-3 col-5">
                          <div className="admin-schedules-input-wrapper">
                            <label className="admin-schedules-label-mini">{t('admin.schedules.startTime')}</label>
                            <input 
                              type="time" 
                              className="form-control form-control-sm border-0 bg-transparent p-0 fw-bold"
                              value={shift.startTime}
                              onChange={(e) => {
                                const newShifts = [...routineShifts];
                                newShifts[idx].startTime = e.target.value;
                                setRoutineShifts(newShifts);
                              }}
                              required
                            />
                          </div>
                        </div>
                        <div className="col-md-3 col-5">
                          <div className="admin-schedules-input-wrapper">
                            <label className="admin-schedules-label-mini">{t('admin.schedules.endTime')}</label>
                            <input 
                              type="time" 
                              className="form-control form-control-sm border-0 bg-transparent p-0 fw-bold"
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
                        <div className="col-md-1 col-2 text-end">
                          <button 
                            type="button" 
                            onClick={() => {
                              const newShifts = [...routineShifts];
                              newShifts.splice(idx, 1);
                              setRoutineShifts(newShifts);
                            }}
                            className="btn btn-link text-danger p-0 mt-2"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button 
                  type="button"
                  onClick={() => setRoutineShifts([...routineShifts, { startTime: '09:00', endTime: '20:00' }])}
                  className="btn admin-schedules-btn-add-shift"
                >
                  <PlusCircle size={18} className="me-2" /> {t('admin.schedules.addNewShift')}
                </button>
              </div>
              <div className="admin-schedules-modal-footer">
                <button type="button" className="btn admin-schedules-btn-cancel" onClick={() => setShowRoutineModal(false)}>{t('common.cancel')}</button>
                <button type="submit" className="btn admin-schedules-btn-confirm" disabled={isSubmitting}>
                  {isSubmitting ? t('admin.services.saving') : t('admin.schedules.saveRoutine')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
