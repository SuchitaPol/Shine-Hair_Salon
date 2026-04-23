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
import { getAllAppointments, updateAppointmentStatusApi } from '../../api/appointmentApi';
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
    let backgroundColor = '#3b82f6'; // Pending (Blue)
    let opacity = 1;

    const status = app.status ? app.status.toUpperCase() : 'PENDING';
    if (status === 'CONFIRMED') {
      backgroundColor = '#10b981'; // Green
    } else if (status === 'REJECTED' || status === 'CANCELLED') {
      backgroundColor = '#ef4444'; // Red
      opacity = 0.6;
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '6px',
        opacity,
        color: 'white',
        border: '2px solid white', /* To separate overlapping events cleanly */
        display: 'block',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
      }
    };
  };

  return (
    <div className="d-flex flex-column h-100 appointments-container">
      <div className="mb-4">
        <h2 className="h4 fw-bold text-dark mb-1">Appointments Calendar</h2>
        <p className="small text-muted mb-0">Manage and respond to customer booking requests.</p>
      </div>

      {/* Legend Card */}
      <div className="card rounded-4 border shadow-sm p-3 mb-4 bg-white">
        <div className="d-flex flex-wrap align-items-center gap-4">
          <span className="small fw-bold text-dark text-uppercase">Status Legend:</span>
          <div className="d-flex align-items-center gap-2">
            <span className="status-legend-circle status-pending"></span>
            <span className="small text-muted">Pending Request</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="status-legend-circle status-confirmed"></span>
            <span className="small text-muted">Confirmed</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="status-legend-circle status-rejected"></span>
            <span className="small text-muted">Rejected/Cancelled</span>
          </div>
        </div>
      </div>

      {/* Calendar Card */}
      <div className="card rounded-4 border shadow-sm p-4 bg-white flex-grow-1 calendar-card">
        {isLoading ? (
          <div className="d-flex flex-column align-items-center justify-content-center h-100 py-5 gap-3">
            <Loader2 size={48} className="animate-spin text-primary" />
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

      {/* Appointment Detail / Action Modal - Custom implementation with Bootstrap classes */}
      {selectedEvent && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3 transition appointment-modal-overlay">
          <div className="card rounded-4 border-0 shadow-lg w-100 fade-in appointment-modal-card">
            <div className="card-header bg-white border-bottom p-4 d-flex justify-content-between align-items-center">
              <h3 className="h5 fw-bold text-dark mb-0">Appointment Details</h3>
              <button
                onClick={() => setSelectedEvent(null)}
                className="btn btn-link text-muted p-0 shadow-none"
              >
                <XCircle size={24} />
              </button>
            </div>

            <div className="card-body p-4 d-grid gap-4">
              <div className="d-flex align-items-center justify-content-between">
                <span className={`badge rounded-pill fw-bold text-uppercase px-3 py-2 ${selectedEvent.status === 'PENDING' || selectedEvent.status === 'Pending' ? 'bg-primary bg-opacity-10 text-primary' :
                    selectedEvent.status === 'CONFIRMED' || selectedEvent.status === 'Confirmed' ? 'bg-success bg-opacity-10 text-success' :
                      'bg-danger bg-opacity-10 text-danger'
                  }`}>
                  {selectedEvent.status}
                </span>
              </div>

              <div className="d-grid gap-3 bg-light p-3 rounded-4 border">
                <div className="d-flex align-items-center gap-3">
                  <User size={18} className="text-muted" />
                  <div>
                    <p className="small fw-bold text-dark mb-0">{selectedEvent.customerName}</p>
                    <p className="x-small text-muted mb-0">{selectedEvent.phoneNumber}</p>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <Clock size={18} className="text-muted" />
                  <div>
                    <p className="small fw-bold text-dark mb-0">
                      {format(parse(selectedEvent.appointmentDate || selectedEvent.date, 'yyyy-MM-dd', new Date()), 'MMMM do, yyyy')}
                    </p>
                    <p className="x-small text-muted mb-0">{selectedEvent.timeSlot}</p>
                  </div>
                </div>
                <div className="d-flex align-items-start gap-3">
                  <Scissors size={18} className="text-muted mt-1" />
                  <div className="flex-grow-1">
                    <p className="small fw-bold text-dark mb-1">
                      {selectedEvent.services?.map(s => s.name).join(' + ') || 'Generic Service'}
                    </p>
                    <div className="d-flex flex-wrap gap-1 mb-1">
                      {selectedEvent.services?.map((s, idx) => (
                        <span key={idx} className="badge bg-light text-dark border x-small fw-medium">
                          {s.name} (₹{s.price})
                        </span>
                      ))}
                    </div>
                    <p className="x-small text-muted mb-0">{selectedEvent.branch}'s Salon</p>
                  </div>
                </div>
              </div>

              {selectedEvent.status.toUpperCase() === 'PENDING' ? (

                <div className="row g-2 pt-2">
                  <div className="col-6">
                    <button
                      onClick={() => handleStatusUpdate('Rejected')}
                      className="btn btn-outline-danger w-100 rounded-3 fw-bold py-2 d-flex align-items-center justify-content-center gap-2"
                    >
                      <X size={18} /> Reject
                    </button>
                  </div>
                  <div className="col-6">
                    <button
                      onClick={() => handleStatusUpdate('Confirmed')}
                      className="btn btn-success w-100 rounded-3 fw-bold py-2 d-flex align-items-center justify-content-center gap-2 border-0"
                    >
                      <Check size={18} /> Accept
                    </button>
                  </div>
                </div>
              ) : selectedEvent.status.toUpperCase() === 'CONFIRMED' ? (

                <div className="pt-2">
                  <button
                    onClick={() => {
                      if (window.confirm('Are you sure you want to cancel this confirmed appointment?')) {
                        handleStatusUpdate('Cancelled');
                      }
                    }}
                    className="btn btn-outline-danger w-100 rounded-3 fw-bold py-2 d-flex align-items-center justify-content-center gap-2"
                  >
                    <X size={18} /> Cancel Appointment
                  </button>
                </div>
              ) : (
                <div className="pt-2 text-center">
                  <p className="small text-muted fst-italic mb-0">This appointment is {selectedEvent.status.toLowerCase()}.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
