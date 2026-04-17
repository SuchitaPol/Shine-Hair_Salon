import React, { useState, useMemo } from 'react';
import { useSalonStore } from '../../store';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, parseISO, addMinutes } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import '../../../styles/pages/admin/AdminAppointments.css';
import { toast } from 'sonner';
import { Clock, User, Scissors, Check, X, XCircle } from 'lucide-react';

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
  const { appointments, services, updateAppointmentStatus } = useSalonStore();
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [currentView, setCurrentView] = useState(Views.WEEK);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Convert string times to actual Date objects for the calendar
  const events = useMemo(() => {
    return appointments.map(app => {
      // e.g. "2026-03-13" and "09:30 AM"
      const startTime = parse(`${app.date} ${app.timeSlot}`, 'yyyy-MM-dd hh:mm a', new Date());
      const service = services.find(s => s.id === app.serviceId);
      
      // Default to 45 mins if we can't parse the exact duration
      let durationMinutes = 45; 
      if (service?.duration) {
         const match = service.duration.match(/(\d+)/);
         if (match) durationMinutes = parseInt(match[0], 10);
      }
      
      const endTime = addMinutes(startTime, durationMinutes);

      return {
        id: app.id,
        title: `${app.customerName} - ${service?.name || 'Service'}`,
        start: startTime,
        end: endTime,
        resource: app
      };
    });
  }, [appointments, services]);

  const handleSelectEvent = (event) => {
    setSelectedEvent(event.resource);
  };

  const handleStatusUpdate = (status) => {
    if (selectedEvent) {
      updateAppointmentStatus(selectedEvent.id, status);
      setSelectedEvent({ ...selectedEvent, status });
      
      // Simulate SMS/Notification
      if (status === 'Confirmed') {
        toast.success(`Appointment Confirmed! SMS sent to ${selectedEvent.customerName}.`);
      } else if (status === 'Rejected') {
        toast.error(`Appointment Rejected. Notification sent to ${selectedEvent.customerName}.`);
      } else {
        toast.error(`Appointment Cancelled. Notification sent to ${selectedEvent.customerName}.`);
      }
      
      // Auto close modal after a moment or keep it open so they see the state change
      setTimeout(() => setSelectedEvent(null), 1000);
    }
  };

  // Custom styling for events based on status
  const eventPropGetter = (event) => {
    const app = event.resource;
    let backgroundColor = '#3b82f6'; // Pending (Blue)
    let opacity = 1;

    if (app.status === 'Confirmed') {
      backgroundColor = '#10b981'; // Green
    } else if (app.status === 'Rejected' || app.status === 'Cancelled') {
      backgroundColor = '#ef4444'; // Red
      opacity = 0.6;
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '6px',
        opacity,
        color: 'white',
        border: 'none',
        display: 'block'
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
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%', minHeight: 600 }}
          view={currentView}
          onView={(view) => setCurrentView(view)}
          date={currentDate}
          onNavigate={(date) => setCurrentDate(date)}
          views={[Views.DAY, Views.WEEK, Views.MONTH]}
          defaultView={Views.WEEK}
          onSelectEvent={handleSelectEvent}
          eventPropGetter={eventPropGetter}
          popup
        />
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
                 <span className={`badge rounded-pill fw-bold text-uppercase px-3 py-2 ${
                    selectedEvent.status === 'Pending' ? 'bg-primary bg-opacity-10 text-primary' :
                    selectedEvent.status === 'Confirmed' ? 'bg-success bg-opacity-10 text-success' :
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
                    <p className="x-small text-muted mb-0">{selectedEvent.phone}</p>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <Clock size={18} className="text-muted" />
                  <div>
                    <p className="small fw-bold text-dark mb-0">
                      {format(parseISO(selectedEvent.date), 'MMMM do, yyyy')}
                    </p>
                    <p className="x-small text-muted mb-0">{selectedEvent.timeSlot}</p>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <Scissors size={18} className="text-muted" />
                  <div>
                    <p className="small fw-bold text-dark mb-0">
                      {services.find(s => s.id === selectedEvent.serviceId)?.name}
                    </p>
                    <p className="x-small text-muted mb-0">{selectedEvent.branch}'s Salon</p>
                  </div>
                </div>
              </div>

              {selectedEvent.status === 'Pending' ? (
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
              ) : selectedEvent.status === 'Confirmed' ? (
                <div className="pt-2">
                  <button 
                    onClick={() => {
                      if(window.confirm('Are you sure you want to cancel this confirmed appointment?')) {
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
