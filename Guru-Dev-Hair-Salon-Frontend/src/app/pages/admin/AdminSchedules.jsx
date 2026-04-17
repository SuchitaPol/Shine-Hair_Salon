import React from 'react';
import { Clock, Info } from 'lucide-react';
import '../../../styles/pages/admin/AdminSchedules.css';

export const AdminSchedules = () => {
  return (
    <div className="d-grid gap-4">
       <div>
        <h2 className="h4 fw-bold text-dark mb-1">Schedules Configuration</h2>
        <p className="small text-muted mb-0">Manage working hours for salon branches.</p>
      </div>

      <div className="alert border rounded-4 p-4 d-flex gap-3 align-items-start shadow-sm schedules-alert">
        <Info className="flex-shrink-0 mt-1 schedules-info-icon" size={20} />
        <div className="small text-dark lh-base">
          <strong className="d-block mb-1 schedules-note-title">Note for Administrator:</strong>
          According to current system requirements, base working hours are fixed. 
          Custom schedule overrides for special days will be available in future updates. 
          These times define the available booking slots in the customer interface.
        </div>
      </div>

      <div className="row g-4 mb-4">
        {/* Men's Salon Card */}
        <div className="col-md-6">
          <div className="card h-100 rounded-4 border shadow-sm p-4 bg-white position-relative overflow-hidden">
            <div className="schedules-clock-bg">
               <Clock size={120} />
            </div>
            
            <h3 className="h5 fw-bold text-dark mb-4 d-flex align-items-center gap-2">
              <span className="rounded-3 d-flex align-items-center justify-content-center fw-bold text-white shadow-sm branch-letter-box branch-letter-men">M</span>
              Men's Salon Schedule
            </h3>
            
            <div className="d-grid gap-3">
              <div className="card border-light rounded-3 p-3 transition-hover shift-card-men shadow-none">
                 <div className="d-flex align-items-center justify-content-between mb-0">
                    <div className="d-flex align-items-center gap-3">
                       <div className="rounded-circle bg-white p-2 border shadow-sm text-muted">
                          <Clock size={18} />
                       </div>
                       <div>
                         <p className="small fw-bold text-dark mb-0">Morning Shift</p>
                         <p className="x-small text-muted mb-0">Everyday</p>
                       </div>
                    </div>
                    <div className="fw-bold text-dark small px-3 py-1 rounded-pill border time-pill-admin">9:00 AM - 12:00 PM</div>
                 </div>
              </div>

              <div className="card border-light rounded-3 p-3 transition-hover shift-card-men shadow-none">
                 <div className="d-flex align-items-center justify-content-between mb-0">
                    <div className="d-flex align-items-center gap-3">
                       <div className="rounded-circle bg-white p-2 border shadow-sm text-muted">
                          <Clock size={18} />
                       </div>
                       <div>
                         <p className="small fw-bold text-dark mb-0">Evening Shift</p>
                         <p className="x-small text-muted mb-0">Everyday</p>
                       </div>
                    </div>
                    <div className="fw-bold text-dark small px-3 py-1 rounded-pill border time-pill-admin">5:00 PM - 8:00 PM</div>
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* Women's Salon Card */}
        <div className="col-md-6">
          <div className="card h-100 rounded-4 border shadow-sm p-4 bg-white position-relative overflow-hidden" style={{ borderColor: '#fef3c7' }}>
             <div className="schedules-clock-bg schedules-clock-bg-women">
               <Clock size={120} />
            </div>
            
            <h3 className="h5 fw-bold text-dark mb-4 d-flex align-items-center gap-2">
              <span className="rounded-3 d-flex align-items-center justify-content-center fw-bold text-white shadow-sm branch-letter-box branch-letter-women">W</span>
              Women's Salon Schedule
            </h3>
            
            <div className="d-grid gap-3">
              <div className="card rounded-3 p-3 transition-hover shift-card-women shadow-none">
                 <div className="d-flex align-items-center justify-content-between mb-0">
                    <div className="d-flex align-items-center gap-3">
                       <div className="rounded-circle bg-white p-2 border shadow-sm shift-icon-women">
                          <Clock size={18} />
                       </div>
                       <div>
                         <p className="small fw-bold text-dark mb-0">Afternoon Shift</p>
                         <p className="x-small text-muted mb-0">Everyday</p>
                       </div>
                    </div>
                    <div className="fw-bold small px-3 py-1 rounded-pill border time-pill-admin time-pill-women">1:00 PM - 4:00 PM</div>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
