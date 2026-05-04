import React, { useState, useMemo, useEffect } from 'react';
import { useSalonStore } from '../../store';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, parseISO, addMinutes } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import '../../styles/pages/admin/AdminAppointments.css';
import { toast } from 'sonner';
import { Clock, User, Scissors, Check, X, XCircle, Loader2 } from 'lucide-react';
import { getAllServices } from '../../api/salonServiceApi';
import { getAllAppointments, updateAppointmentStatusApi, startAppointmentApi, completeAppointmentApi } from '../../api/appointmentApi';
import { getAllRegularSchedules } from '../../api/scheduleApi';


const locales = {
  enUS,
}

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
})

export const AdminAppointments = () => {
  const { appointments, setAppointments, services, setServices, updateAppointmentStatus } = useSalonStore();
  const [isLoading, setIsLoading] = useState(false);
  const [schedules, setSchedules] = useState([]);

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [currentView, setCurrentView] = useState(Views.WEEK);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Fetch data on mount
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [srvData, apptData, scheduleData] = await Promise.all([
          getAllServices(),
          getAllAppointments(),
          getAllRegularSchedules()
        ]);
        setServices(srvData);
        setAppointments(apptData);
        setSchedules(scheduleData);
      } catch (err) {
        console.error('Admin Fetch Failed:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [setServices, setAppointments]);


  // Convert string times to actual Date objects for the calendar
  const events = useMemo(() => {
    return appointments.map(app => {
      // e.g. "2026-03-13" and "09:30 AM"
      const startTime = parse(`${app.appointmentDate} ${app.timeSlot}`, 'yyyy-MM-dd hh:mm a', new Date());

      // Use the services list from the appointment object
      const appServices = app.services || [];

      // Calculate total duration
      const totalDurationMinutes = appServices.reduce((sum, s) => {
        const match = s.duration?.match(/(\d+)/);
        return sum + (match ? parseInt(match[1], 10) : 45);
      }, 0) || 45;

      const endTime = addMinutes(startTime, totalDurationMinutes);
      const serviceNames = appServices.map(s => s.name).join(' + ');

      return {
        id: app.id,
        title: `${app.customerName} - ${serviceNames || 'No Services'}`,
        start: startTime,
        end: endTime,
        resource: app
      };
    });
  }, [appointments]);

  const calendarBounds = useMemo(() => {
    let minHour = 8; // Default 8 AM
    let maxHour = 20; // Default 8 PM
    
    if (schedules && schedules.length > 0) {
      let earliest = 24;
      let latest = 0;
      schedules.forEach(schedule => {
        if (schedule.shifts && schedule.shifts.length > 0) {
          schedule.shifts.forEach(shift => {
            const startHour = parseInt(shift.startTime.split(':')[0], 10);
            const endHour = parseInt(shift.endTime.split(':')[0], 10);
            if (startHour < earliest) earliest = startHour;
            if (endHour > latest) latest = endHour;
          });
        }
      });
      if (earliest < 24) minHour = earliest;
      if (latest > 0) maxHour = latest;
    }
    
    const minTime = new Date();
    minTime.setHours(minHour, 0, 0);
    const maxTime = new Date();
    maxTime.setHours(maxHour, 0, 0);
    
    return { min: minTime, max: maxTime };
  }, [schedules]);

  const handleSelectEvent = (event) => {
    setSelectedEvent(event.resource);
  };

  const handleStartAppointment = async () => {
    if (selectedEvent) {
      try {
        const updated = await startAppointmentApi(selectedEvent.id);
        updateAppointmentStatus(selectedEvent.id, 'IN_PROGRESS');
        setAppointments(appointments.map(a => a.id === selectedEvent.id ? { ...a, status: 'IN_PROGRESS', actualStartTime: updated.actualStartTime } : a));
        setSelectedEvent({ ...selectedEvent, status: 'IN_PROGRESS', actualStartTime: updated.actualStartTime });
        toast.success('Appointment Started!');
      } catch (err) {
        toast.error('Failed to start appointment');
      }
    }
  };

  const handleCompleteAppointment = async () => {
    if (selectedEvent) {
      try {
        const updated = await completeAppointmentApi(selectedEvent.id);
        updateAppointmentStatus(selectedEvent.id, 'COMPLETED');
        
        // Refresh all appointments to see if others are now DELAYED
        const apptData = await getAllAppointments();
        setAppointments(apptData);
        
        setSelectedEvent({ ...selectedEvent, status: 'COMPLETED', actualEndTime: updated.actualEndTime, delayMinutes: updated.delayMinutes });
        toast.success('Appointment Completed!');
        if (updated.delayMinutes > 0) {
           toast.info(`Delay of ${updated.delayMinutes} mins recorded.`);
        }
      } catch (err) {
        toast.error('Failed to complete appointment');
      }
    }
  };

  const handleStatusUpdate = async (status) => {
    if (selectedEvent) {
      try {
        // Backend mapping: status needs to be uppercase for enum if sent as string
        const backendStatus = status.toUpperCase();
        const updated = await updateAppointmentStatusApi(selectedEvent.id, backendStatus);

        updateAppointmentStatus(selectedEvent.id, status);
        setSelectedEvent({ ...selectedEvent, status });

        if (status.toUpperCase() === 'CONFIRMED') {
          toast.success(`Appointment Confirmed! Confirmation notification triggered.`);
        } else if (status.toUpperCase() === 'REJECTED') {
          toast.error(`Appointment Rejected.`);
        } else {
          toast.error(`Appointment Cancelled.`);
        }

        setTimeout(() => setSelectedEvent(null), 800);
      } catch (err) {
        console.error('Status update failed:', err);
        toast.error('Failed to update status on server.');
      }
    }
  };

  // Custom styling for events based on status
  const eventPropGetter = (event) => {
    const app = event.resource;
    let backgroundColor = '#fff7ed'; // Pending (Yellow)
    let textColor = '#f59e0b';
    let borderColor = '#fbbf24';
    let opacity = 1;

    const status = app.status ? app.status.toUpperCase() : 'PENDING';
    if (status === 'CONFIRMED') {
      backgroundColor = '#ecfdf5'; // Green
      textColor = '#10b981';
      borderColor = '#34d399';
    } else if (status === 'IN_PROGRESS') {
      backgroundColor = '#eff6ff'; // Blue
      textColor = '#3b82f6';
      borderColor = '#60a5fa';
    } else if (status === 'COMPLETED') {
      backgroundColor = '#f3f4f6'; // Gray
      textColor = '#6b7280';
      borderColor = '#9ca3af';
    } else if (status === 'DELAYED') {
      backgroundColor = '#fff1f2'; // Dark Pink/Reddish
      textColor = '#e11d48';
      borderColor = '#fb7185';
    } else if (status === 'REJECTED' || status === 'CANCELLED') {
      backgroundColor = '#fef2f2'; // Red
      textColor = '#ef4444';
      borderColor = '#f87171';
    }

    return {
      style: {
        backgroundColor,
        color: textColor,
        borderRadius: '4px',
        opacity,
        borderLeft: `4px solid ${borderColor}`,
        borderTop: 'none',
        borderRight: 'none',
        borderBottom: 'none',
        display: 'block',
        boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
        fontWeight: '700',
        fontSize: '0.75rem'
      }
    };
  };

  return (
    <div className="admin-appt-wrapper">
      <div className="mb-4">
        <h2 className="h4 fw-bold text-dark mb-1">Appointments Calendar</h2>
        <p className="small text-muted mb-0">Manage and respond to customer booking requests.</p>
      </div>

      {/* Legend Card */}
      <div className="admin-appt-legend-card">
        <div className="d-flex flex-wrap align-items-center gap-4">
          <span className="admin-appt-legend-title">Status Legend:</span>
          <div className="d-flex align-items-center gap-2">
            <span className="admin-appt-legend-circle status-pending"></span>
            <span className="small text-muted">Pending</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="admin-appt-legend-circle status-confirmed"></span>
            <span className="small text-muted">Confirmed</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="admin-appt-legend-circle" style={{ backgroundColor: '#eff6ff', border: '2px solid #60a5fa' }}></span>
            <span className="small text-muted">In Progress</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="admin-appt-legend-circle" style={{ backgroundColor: '#fff1f2', border: '2px solid #fb7185' }}></span>
            <span className="small text-muted">Delayed</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="admin-appt-legend-circle" style={{ backgroundColor: '#f3f4f6', border: '2px solid #9ca3af' }}></span>
            <span className="small text-muted">Completed</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="admin-appt-legend-circle status-rejected"></span>
            <span className="small text-muted">Rejected/Cancelled</span>
          </div>
        </div>
      </div>

      {/* Calendar Card */}
      <div className="admin-appt-calendar-card">
        {isLoading ? (
          <div className="admin-appt-loading">
            <Loader2 size={48} className="animate-spin admin-appt-accent" />
            <p className="text-muted fw-medium">Loading appointments...</p>
          </div>
        ) : (
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            style={{ height: 'calc(100vh - 300px)', minHeight: 600 }}
            view={currentView}
            onView={(view) => setCurrentView(view)}
            date={currentDate}
            onNavigate={(date) => setCurrentDate(date)}
            views={[Views.DAY, Views.WEEK, Views.MONTH]}
            defaultView={Views.WEEK}
            onSelectEvent={handleSelectEvent}
            eventPropGetter={eventPropGetter}
            step={30}
            timeslots={1}
            dayLayoutAlgorithm="no-overlap"
            min={calendarBounds.min}
            max={calendarBounds.max}
            popup
          />
        )}
      </div>

      {/* Appointment Detail / Action Modal */}
      {selectedEvent && (
        <div className="admin-appt-modal-overlay">
          <div className="admin-appt-modal-card">
            <div className="admin-appt-modal-header">
              <h3 className="h5 fw-bold text-dark mb-0">Appointment Details</h3>
              <button
                onClick={() => setSelectedEvent(null)}
                className="btn-close"
              />
            </div>

            <div className="admin-appt-modal-body">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className={`admin-appt-badge ${selectedEvent.status.toUpperCase()}`}>
                  {selectedEvent.status}
                </span>
              </div>

              <div className="admin-appt-info-box">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <User size={18} className="text-muted" />
                  <div>
                    <p className="fw-bold text-dark mb-0">{selectedEvent.customerName}</p>
                    <p className="small text-muted mb-0">{selectedEvent.phoneNumber}</p>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <Clock size={18} className="text-muted" />
                  <div>
                    <p className="fw-bold text-dark mb-0">
                      {format(parse(selectedEvent.appointmentDate || selectedEvent.date, 'yyyy-MM-dd', new Date()), 'MMMM do, yyyy')}
                    </p>
                    <p className="small text-muted mb-0">{selectedEvent.timeSlot}</p>
                  </div>
                </div>
                <div className="d-flex align-items-start gap-3">
                  <Scissors size={18} className="text-muted mt-1" />
                  <div className="flex-grow-1">
                    <p className="fw-bold text-dark mb-1">
                      {selectedEvent.services?.map(s => s.name).join(' + ') || 'Generic Service'}
                    </p>
                    <div className="d-flex flex-wrap gap-1 mb-2">
                      {selectedEvent.services?.map((s, idx) => (
                        <span key={idx} className="admin-appt-service-tag">
                          {s.name} (₹{s.price})
                        </span>
                      ))}
                    </div>
                    <div className="d-flex align-items-center justify-content-between">
                       <p className="small text-muted mb-0">{selectedEvent.branch}'s Salon</p>
                       {selectedEvent.employee && (
                         <p className="small fw-bold text-dark mb-0">
                           Professional: {selectedEvent.employee.name}
                         </p>
                       )}
                    </div>
                  </div>
                </div>
              </div>

              {selectedEvent.status.toUpperCase() === 'PENDING' ? (
                <div className="row g-2 pt-3">
                  <div className="col-6">
                    <button
                      onClick={() => handleStatusUpdate('Rejected')}
                      className="btn admin-appt-btn-reject"
                    >
                      Reject
                    </button>
                  </div>
                  <div className="col-6">
                    <button
                      onClick={() => handleStatusUpdate('Confirmed')}
                      className="btn admin-appt-btn-confirm"
                    >
                      Accept
                    </button>
                  </div>
                </div>
              ) : selectedEvent.status.toUpperCase() === 'CONFIRMED' || selectedEvent.status.toUpperCase() === 'DELAYED' ? (
                <div className="pt-3 d-flex flex-column gap-2">
                  <button
                    onClick={handleStartAppointment}
                    className="btn btn-primary w-100"
                  >
                    Start Service
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm('Are you sure you want to cancel this appointment?')) {
                        handleStatusUpdate('Cancelled');
                      }
                    }}
                    className="btn admin-appt-btn-reject w-100"
                  >
                    Cancel Appointment
                  </button>
                  {selectedEvent.status.toUpperCase() === 'DELAYED' && (
                    <div className="alert alert-danger mb-0 py-2 small">
                      <strong>DELAYED:</strong> {selectedEvent.delayMinutes} mins delay detected.
                    </div>
                  )}
                </div>
              ) : selectedEvent.status.toUpperCase() === 'IN_PROGRESS' ? (
                <div className="pt-3">
                  <button
                    onClick={handleCompleteAppointment}
                    className="btn btn-success w-100"
                  >
                    Complete Service
                  </button>
                </div>
              ) : (
                <div className="pt-3 text-center">
                  <p className="small text-muted fst-italic mb-0">Appointment is {selectedEvent.status.toLowerCase()}.</p>
                  {selectedEvent.delayMinutes > 0 && (
                    <p className="small text-danger fw-bold mt-1">Delay: {selectedEvent.delayMinutes} mins</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
