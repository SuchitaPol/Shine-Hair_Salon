import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSalonStore } from '../../store';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, parseISO, addMinutes } from 'date-fns';
import { enUS, hi } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import '../../styles/pages/admin/AdminAppointments.css';
import { toast } from 'sonner';
import Swal from 'sweetalert2';
import { Clock, User, Scissors, Check, X, XCircle, Loader2, Camera, Upload, RefreshCw, Calendar as CalendarIcon } from 'lucide-react';
import { getAllServices } from '../../api/salonServiceApi';
import { getAllAppointments, updateAppointmentStatusApi, startAppointmentApi, completeAppointmentApi, rescheduleAppointmentApi } from '../../api/appointmentApi';
import { getAllRegularSchedules, getAvailableSlots } from '../../api/scheduleApi';
import { API_BASE_URL } from '../../api/axiosConfig';
import { AutoTranslate } from '../../components/common/AutoTranslate';
import { motion, AnimatePresence } from 'motion/react';

const locales = {
  'en-US': enUS,
  'hi': hi,
  'mr': hi // Use Hindi for Marathi as fallback since mr is missing in current date-fns version
}

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
})

export const AdminAppointments = () => {
  const { t, i18n } = useTranslation();
  const { appointments, setAppointments, services, setServices, updateAppointmentStatus } = useSalonStore();
  const [isLoading, setIsLoading] = useState(false);
  const [schedules, setSchedules] = useState([]);

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [currentView, setCurrentView] = useState(Views.WEEK);
  const [currentDate, setCurrentDate] = useState(new Date());

  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const [servicePhotos, setServicePhotos] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reschedule State
  const [showReschedule, setShowReschedule] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [rescheduleTimeSlot, setRescheduleTimeSlot] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Fetch slots for reschedule
  useEffect(() => {
    if (showReschedule && selectedEvent && rescheduleDate) {
      setIsLoadingSlots(true);
      getAvailableSlots(selectedEvent.branch, rescheduleDate)
        .then(slots => {
          setAvailableSlots(slots);
        })
        .catch(err => console.error("Failed to fetch slots:", err))
        .finally(() => setIsLoadingSlots(false));
    }
  }, [showReschedule, selectedEvent, rescheduleDate]);

  const handleAdminReschedule = async () => {
    if (!rescheduleTimeSlot) {
      toast.error(t('myBookings.selectNewTime'));
      return;
    }
    setIsSubmitting(true);
    try {
      await rescheduleAppointmentApi(selectedEvent.id, {
        newDate: rescheduleDate,
        newTimeSlot: rescheduleTimeSlot
      });
      
      const apptData = await getAllAppointments();
      setAppointments(apptData);
      
      toast.success(t('myBookings.rescheduleSuccess'));
      setShowReschedule(false);
      setSelectedEvent(null);
    } catch (err) {
      toast.error(t('myBookings.rescheduleError') || "Reschedule failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startCamera = async () => {
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      toast.error(t('admin.appointments.toast.cameraDenied') || "Could not access camera. Please check permissions.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const takeSnapshot = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        const file = new File([blob], `service_capture_${servicePhotos.length + 1}.jpg`, { type: "image/jpeg" });
        if (servicePhotos.length < 3) {
          setServicePhotos([...servicePhotos, file]);
          setPhotoPreviews([...photoPreviews, URL.createObjectURL(blob)]);
        }
        stopCamera();
      }, 'image/jpeg', 0.9);
    }
  };

  // Stop camera when modal is closed
  useEffect(() => {
    if (!selectedEvent || !showPhotoUpload) {
      stopCamera();
    }
  }, [selectedEvent, showPhotoUpload]);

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


  // Get current locale for date-fns
  const dateLocale = useMemo(() => {
    if (i18n.language === 'hi') return hi;
    if (i18n.language === 'mr') return hi; // Fallback to hi for mr
    return enUS;
  }, [i18n.language]);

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
      const serviceNames = appServices.map(s => t(`services.items.${s.name}`, s.name)).join(' + ');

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
        toast.success(t('admin.appointments.toast.started'));
      } catch (err) {
        toast.error(t('admin.appointments.toast.startFailed'));
      }
    }
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);
    if (servicePhotos.length >= 3) {
      toast.error(t('admin.appointments.toast.maxPhotos') || "Maximum 3 photos allowed");
      return;
    }
    
    const remaining = 3 - servicePhotos.length;
    const filesToAdd = files.slice(0, remaining);
    
    const newPreviews = filesToAdd.map(file => URL.createObjectURL(file));
    setServicePhotos([...servicePhotos, ...filesToAdd]);
    setPhotoPreviews([...photoPreviews, ...newPreviews]);
  };

  const removePhoto = (index) => {
    const newPhotos = [...servicePhotos];
    newPhotos.splice(index, 1);
    setServicePhotos(newPhotos);
    
    const newPreviews = [...photoPreviews];
    URL.revokeObjectURL(newPreviews[index]);
    newPreviews.splice(index, 1);
    setPhotoPreviews(newPreviews);
  };

  const handleCompleteAppointment = async () => {
    if (selectedEvent) {
      setIsSubmitting(true);
      try {
        const updated = await completeAppointmentApi(selectedEvent.id, servicePhotos);
        updateAppointmentStatus(selectedEvent.id, 'COMPLETED');
        
        // Refresh all appointments
        const apptData = await getAllAppointments();
        setAppointments(apptData);
        
        setSelectedEvent({ 
          ...selectedEvent, 
          status: 'COMPLETED', 
          actualEndTime: updated.actualEndTime, 
          delayMinutes: updated.delayMinutes,
          servicePhotos: updated.servicePhotos 
        });
        
        toast.success(t('admin.appointments.toast.completed'));
        if (updated.delayMinutes > 0) {
           toast.info(t('admin.appointments.toast.delayRecorded', { count: updated.delayMinutes }));
        }
        setShowPhotoUpload(false);
        setServicePhotos([]);
        setPhotoPreviews([]);
      } catch (err) {
        toast.error(t('admin.appointments.toast.completeFailed'));
      } finally {
        setIsSubmitting(false);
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
          toast.success(t('admin.appointments.toast.confirmed'));
        } else if (status.toUpperCase() === 'REJECTED') {
          toast.error(t('admin.appointments.toast.rejected'));
        } else {
          toast.error(t('admin.appointments.toast.cancelled'));
        }

        setTimeout(() => setSelectedEvent(null), 800);
      } catch (err) {
        console.error('Status update failed:', err);
        toast.error(t('admin.appointments.toast.updateFailed'));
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
        <h2 className="h4 fw-bold text-dark mb-1">{t('admin.appointments.title')}</h2>
        <p className="small text-muted mb-0">{t('admin.appointments.subtitle')}</p>
      </div>

      {/* Legend Card */}
      <div className="admin-appt-legend-card">
        <div className="d-flex flex-wrap align-items-center gap-4">
          <span className="admin-appt-legend-title">{t('admin.appointments.statusLegend')}</span>
          <div className="d-flex align-items-center gap-2">
            <span className="admin-appt-legend-circle status-pending"></span>
            <span className="small text-muted">{t('myBookings.status.pending')}</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="admin-appt-legend-circle status-confirmed"></span>
            <span className="small text-muted">{t('myBookings.status.confirmed')}</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="admin-appt-legend-circle" style={{ backgroundColor: '#eff6ff', border: '2px solid #60a5fa' }}></span>
            <span className="small text-muted">{t('myBookings.status.inProgress')}</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="admin-appt-legend-circle" style={{ backgroundColor: '#fff1f2', border: '2px solid #fb7185' }}></span>
            <span className="small text-muted">{t('myBookings.status.delayed')}</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="admin-appt-legend-circle" style={{ backgroundColor: '#f3f4f6', border: '2px solid #9ca3af' }}></span>
            <span className="small text-muted">{t('myBookings.status.completed')}</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="admin-appt-legend-circle status-rejected"></span>
            <span className="small text-muted">{t('admin.appointments.rejectedCancelled') || 'Rejected/Cancelled'}</span>
          </div>
        </div>
      </div>

      {/* Calendar Card */}
      <div className="admin-appt-calendar-card">
        {isLoading ? (
          <div className="admin-appt-loading">
            <Loader2 size={48} className="animate-spin admin-appt-accent" />
            <p className="text-muted fw-medium">{t('admin.appointments.loading')}</p>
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
            culture={i18n.language}
            messages={{
              today: t('admin.appointments.today'),
              previous: t('admin.appointments.previous'),
              next: t('admin.appointments.next'),
              month: t('admin.appointments.month'),
              week: t('admin.appointments.week'),
              day: t('admin.appointments.day'),
              agenda: t('admin.layout.reports'),
              date: t('admin.appointments.date'),
              time: t('admin.appointments.timeSlot'),
              event: t('admin.appointments.title'),
              noEventsInRange: t('admin.dashboard.noAppointments')
            }}
            popup
          />
        )}
      </div>

      {/* Appointment Detail / Action Modal */}
      {selectedEvent && (
        <div className="admin-appt-modal-overlay">
          <div className="admin-appt-modal-card">
            <div className="admin-appt-modal-header">
              <h3 className="h5 fw-bold text-dark mb-0">{t('admin.appointments.detailsTitle')}</h3>
              <button
                onClick={() => setSelectedEvent(null)}
                className="btn-close"
              />
            </div>

            <div className="admin-appt-modal-body">
              <div className="admin-appt-modal-grid">
                {/* Left Side: Appointment Info */}
                <div className="admin-appt-modal-details">
                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <h4 className="small fw-black uppercase letter-spacing-1 text-muted mb-0">{t('admin.appointments.customerInfo')}</h4>
                    <span className={`admin-appt-badge ${selectedEvent.status.toUpperCase()}`}>
                      {t(`myBookings.status.${selectedEvent.status.toLowerCase().replace(/_([a-z])/g, (m, p1) => p1.toUpperCase())}`) || selectedEvent.status}
                    </span>
                  </div>

                  <div className="admin-appt-info-box shadow-sm mb-4">
                    <div className="d-flex align-items-center gap-3 mb-4">
                      <div className="bg-primary-light p-2 rounded-circle">
                        <User size={20} className="text-primary" />
                      </div>
                      <div>
                        <p className="fw-bold text-dark mb-0 fs-5">{selectedEvent.customerName}</p>
                        <p className="small text-muted mb-0">{selectedEvent.phoneNumber}</p>
                      </div>
                    </div>

                    <div className="row g-3 mb-4">
                      <div className="col-6">
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <CalendarIcon size={14} className="text-muted" />
                          <span className="x-small text-muted uppercase fw-bold">{t('admin.appointments.date')}</span>
                        </div>
                        <p className="fw-bold text-dark mb-0">
                          {format(parse(selectedEvent.appointmentDate || selectedEvent.date, 'yyyy-MM-dd', new Date()), 'MMM do, yyyy', { locale: dateLocale })}
                        </p>
                      </div>
                      <div className="col-6">
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <Clock size={14} className="text-muted" />
                          <span className="x-small text-muted uppercase fw-bold">{t('admin.appointments.timeSlot')}</span>
                        </div>
                        <p className="fw-bold text-dark mb-0">{selectedEvent.timeSlot}</p>
                      </div>
                    </div>

                    <div className="border-top pt-3 mt-3">
                      <div className="d-flex align-items-start gap-3">
                        <div className="bg-secondary-light p-2 rounded-circle mt-1">
                          <Scissors size={18} className="text-secondary" />
                        </div>
                        <div className="flex-grow-1">
                          <span className="x-small text-muted uppercase fw-bold d-block mb-2">{t('admin.appointments.servicesRequested')}</span>
                          <div className="d-flex flex-wrap gap-2 mb-3">
                            {selectedEvent.services?.map((s, idx) => (
                              <span key={idx} className="admin-appt-service-tag shadow-sm py-1 px-3">
                                {s.name} <span className="text-primary fw-bold ml-1">₹{s.price}</span>
                              </span>
                            ))}
                          </div>
                          <div className="d-flex align-items-center justify-content-between bg-white p-2 rounded border">
                             <div className="d-flex align-items-center gap-2">
                               <div className="bg-light p-1 rounded">
                                 <RefreshCw size={12} className="text-muted" />
                               </div>
                               <p className="small text-muted mb-0">{selectedEvent.branch}'s Salon</p>
                             </div>
                             {selectedEvent.employee && (
                               <div className="d-flex align-items-center gap-2">
                                 <div className="bg-success-light p-1 rounded">
                                   <User size={12} className="text-success" />
                                 </div>
                                 <p className="small fw-bold text-dark mb-0">
                                   <AutoTranslate text={selectedEvent.employee.name} i18nKey={`admin.employees.stylistNames.${selectedEvent.employee.name.trim()}`} />
                                 </p>
                               </div>
                             )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="admin-appt-actions mt-2">
                    {selectedEvent.status.toUpperCase() === 'PENDING' ? (
                      <div className="d-flex flex-column gap-2">
                        <div className="d-flex gap-3">
                          <button
                            onClick={() => handleStatusUpdate('Rejected')}
                            className="btn admin-appt-btn-reject flex-grow-1 d-flex align-items-center justify-content-center gap-2"
                          >
                            <XCircle size={18} />
                            {t('admin.appointments.reject')}
                          </button>
                          <button
                            onClick={() => handleStatusUpdate('Confirmed')}
                            className="btn admin-appt-btn-confirm flex-grow-1 d-flex align-items-center justify-content-center gap-2"
                          >
                            <Check size={18} />
                            {t('admin.appointments.confirm')}
                          </button>
                        </div>
                        <button
                          onClick={() => { setShowReschedule(true); setRescheduleDate(selectedEvent.appointmentDate || selectedEvent.date); }}
                          className="btn btn-outline-primary w-100 fw-bold d-flex align-items-center justify-content-center gap-2"
                          style={{ borderRadius: 'var(--radius-md)', padding: '10px' }}
                        >
                          <CalendarIcon size={18} />
                          {t('myBookings.reschedule')}
                        </button>
                      </div>
                    ) : selectedEvent.status.toUpperCase() === 'CONFIRMED' || selectedEvent.status.toUpperCase() === 'DELAYED' ? (
                      <div className="d-flex flex-column gap-3">
                        <button
                          onClick={handleStartAppointment}
                          className="btn btn-primary w-100 fw-bold py-3 shadow-sm d-flex align-items-center justify-content-center gap-2"
                        >
                          <Clock size={20} />
                          {t('admin.appointments.startService')}
                        </button>
                        <div className="d-flex gap-2 align-items-center">
                          <button
                            onClick={() => { setShowReschedule(true); setRescheduleDate(selectedEvent.appointmentDate || selectedEvent.date); }}
                            className="btn btn-outline-primary flex-grow-1 fw-bold d-flex align-items-center justify-content-center gap-2"
                            style={{ borderRadius: 'var(--radius-md)', padding: '10px' }}
                          >
                            <CalendarIcon size={18} />
                            {t('myBookings.reschedule')}
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(t('admin.appointments.toast.cancelConfirm') || 'Are you sure you want to cancel this appointment?')) {
                                handleStatusUpdate('Cancelled');
                              }
                            }}
                            className="btn btn-link text-danger flex-grow-1 text-decoration-none fw-bold small"
                          >
                            {t('admin.appointments.cancelAppt')}
                          </button>
                        </div>
                      </div>
                    ) : selectedEvent.status.toUpperCase() === 'IN_PROGRESS' ? (
                      <div className="bg-primary-light p-3 rounded border border-primary-subtle text-center">
                        <Loader2 size={24} className="animate-spin text-primary mb-2 mx-auto" />
                        <p className="fw-bold text-primary mb-0">{t('admin.appointments.inProgressMsg')}</p>
                        <p className="x-small text-primary-emphasis mb-0">{t('admin.appointments.completionFormMsg')}</p>
                      </div>
                    ) : (
                      <div className="text-center bg-light rounded-pill py-3 border">
                        <p className="small text-muted uppercase fw-black mb-0 letter-spacing-2">
                          {t(`myBookings.status.${selectedEvent.status.toLowerCase().replace(/_([a-z])/g, (m, p1) => p1.toUpperCase())}`) || selectedEvent.status}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Side: Payment Proof */}
                <div className="admin-appt-modal-payment border-start">
                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <h6 className="fw-black uppercase small mb-0 letter-spacing-1">{t('admin.appointments.paymentVerification')}</h6>
                    <div className={`badge ${selectedEvent.amountPaid > 0 ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'} border rounded-pill px-3`}>
                      {selectedEvent.amountPaid > 0 ? t('admin.appointments.advancePaid') : t('admin.appointments.pendingPayment')}
                    </div>
                  </div>

                  <div className="flex-grow-1 d-flex flex-column">
                    {selectedEvent.paymentImageUrl ? (
                      <div className="payment-proof-image-container rounded-4 overflow-hidden border shadow-sm flex-grow-1 mb-3 position-relative bg-white">
                        <img 
                          src={`${API_BASE_URL}${selectedEvent.paymentImageUrl}`} 
                          alt="Payment Proof" 
                          className="img-fluid cursor-pointer"
                          style={{ objectFit: 'contain', width: '100%', height: '100%' }}
                          onClick={() => window.open(`${API_BASE_URL}${selectedEvent.paymentImageUrl}`, '_blank')}
                        />
                        <div className="position-absolute bottom-0 start-0 end-0 bg-dark bg-opacity-50 text-white p-2 text-center x-small backdrop-blur">
                          {t('admin.appointments.clickToView')}
                        </div>
                      </div>
                    ) : (
                      <div className="flex-grow-1 d-flex flex-column align-items-center justify-content-center bg-white rounded-4 border border-dashed p-5 shadow-inner mb-3">
                        <div className="bg-light p-4 rounded-circle mb-3">
                          <Upload size={32} className="text-muted opacity-50" />
                        </div>
                        <p className="small text-muted fw-bold uppercase letter-spacing-1 text-center mb-0">
                          {t('admin.appointments.noPaymentProof').split(' ').join('<br/>')}
                        </p>
                      </div>
                    )}
                    
                    <div className="bg-white p-4 rounded-4 shadow-sm border mt-auto">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span className="small text-muted fw-bold uppercase">{t('admin.appointments.totalBill')}</span>
                        <span className="fs-5 fw-black text-dark">₹{selectedEvent.totalAmount}</span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                        <span className="small text-muted fw-bold uppercase">{t('admin.appointments.paidAdvance')}</span>
                        <span className="fs-5 fw-black text-success">₹{selectedEvent.amountPaid || 0}</span>
                      </div>
                      {selectedEvent.amountPaid < selectedEvent.totalAmount && (
                        <div className="d-flex justify-content-between align-items-center pt-2">
                          <span className="x-small text-muted fw-bold uppercase">{t('admin.appointments.balanceDue')}</span>
                          <span className="x-small fw-black text-danger">₹{selectedEvent.totalAmount - (selectedEvent.amountPaid || 0)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Completion Form / Service Result */}
              <div className="p-4 border-top bg-white">
                {selectedEvent.status.toUpperCase() === 'IN_PROGRESS' ? (
                  <div className="photo-upload-container">
                    {!showPhotoUpload ? (
                      <button
                        onClick={() => setShowPhotoUpload(true)}
                        className="btn btn-success w-100 py-3 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                      >
                        <Check size={20} />
                        {t('admin.appointments.completeClose')}
                      </button>
                    ) : (
                      <div className="photo-upload-form border-0 p-0">
                        <div className="d-flex align-items-center justify-content-between mb-3">
                          <h6 className="fw-bold text-dark mb-0">{t('admin.appointments.completionDetails')}</h6>
                          <button 
                            onClick={() => setShowPhotoUpload(false)}
                            className="btn btn-sm btn-link text-muted text-decoration-none"
                          >
                            {t('common.cancel')}
                          </button>
                        </div>
                        
                        <div className="bg-light p-4 rounded-4 border mb-4">
                          <p className="small fw-bold text-muted mb-3 uppercase letter-spacing-1 text-center">{t('admin.appointments.captureOrUploadPhoto') || 'Capture or Upload After-Service Photo (Max 3)'}</p>
                          
                          {isCameraActive ? (
                            <div className="mb-0">
                              <div className="position-relative rounded-4 overflow-hidden border-4 border-white shadow bg-dark" style={{ height: '350px' }}>
                                <video 
                                  ref={videoRef} 
                                  autoPlay 
                                  playsInline 
                                  className="w-100 h-100 object-fit-cover"
                                />
                                <div className="position-absolute bottom-0 start-0 end-0 p-3 d-flex justify-content-center gap-3 bg-gradient-to-t from-black-70">
                                  <button 
                                    onClick={takeSnapshot}
                                    className="btn btn-primary rounded-pill px-4 py-2 d-flex align-items-center gap-2 shadow-lg"
                                  >
                                    <Camera size={18} />
                                    {t('admin.appointments.capturePhoto')}
                                  </button>
                                  <button 
                                    onClick={stopCamera}
                                    className="btn btn-dark rounded-pill px-4 py-2 d-flex align-items-center gap-2 shadow-lg"
                                  >
                                    <X size={18} />
                                    {t('common.cancel')}
                                  </button>
                                </div>
                              </div>
                              <canvas ref={canvasRef} style={{ display: 'none' }} />
                            </div>
                          ) : (
                            <div className="mb-0">
                              {photoPreviews.length > 0 && (
                                <div className="row g-2 mb-3">
                                  {photoPreviews.map((preview, idx) => (
                                    <div key={idx} className="col-4">
                                      <div className="position-relative">
                                        <img 
                                          src={preview} 
                                          alt={`Preview ${idx + 1}`} 
                                          className="img-fluid rounded-3 border shadow-sm w-100" 
                                          style={{ height: '100px', objectFit: 'cover' }} 
                                        />
                                        <button 
                                          onClick={() => removePhoto(idx)}
                                          className="position-absolute top-0 end-0 btn btn-danger btn-sm rounded-circle p-1 m-1 shadow-sm"
                                          style={{ width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', top: '-10px', right: '-10px' }}
                                        >
                                          <X size={14} />
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                              
                              {photoPreviews.length < 3 && (
                                <div className="row g-3">
                                  <div className="col-md-6">
                                    <button 
                                      onClick={startCamera}
                                      className="btn btn-white w-100 h-100 d-flex flex-column align-items-center justify-content-center gap-3 py-5 rounded-4 border-2 border-dashed border-primary-subtle hover-bg-primary-light transition-all"
                                    >
                                      <div className="bg-primary-light p-3 rounded-circle text-primary">
                                        <Camera size={32} />
                                      </div>
                                      <span className="fw-bold text-primary">{t('admin.appointments.useLiveCamera')}</span>
                                    </button>
                                  </div>
                                  <div className="col-md-6">
                                    <label className="btn btn-white w-100 h-100 d-flex flex-column align-items-center justify-content-center gap-3 py-5 rounded-4 border-2 border-dashed border-secondary-subtle hover-bg-secondary-light transition-all cursor-pointer">
                                      <input 
                                        type="file" 
                                        accept=".jpg, .jpeg" 
                                        multiple
                                        onChange={handlePhotoChange} 
                                        hidden 
                                      />
                                      <div className="bg-secondary-light p-3 rounded-circle text-secondary">
                                        <Upload size={32} />
                                      </div>
                                      <span className="fw-bold text-secondary">{t('admin.appointments.uploadFromDevice')}</span>
                                    </label>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="d-flex gap-3">
                          <button
                            onClick={handleCompleteAppointment}
                            className="btn btn-success btn-lg flex-grow-1 fw-black py-3 rounded-4 shadow-sm d-flex align-items-center justify-content-center gap-2"
                            disabled={isSubmitting}
                          >
                            {isSubmitting ? (
                              <>
                                <Loader2 size={24} className="animate-spin" />
                                {t('booking.step5.processing')}
                              </>
                            ) : (
                              <>
                                <Check size={24} />
                                {t('admin.appointments.finalizeAppt')}
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="service-result-section">
                    {((selectedEvent.servicePhotos && selectedEvent.servicePhotos.length > 0) || selectedEvent.servicePhoto) && (
                      <div className="mb-0">
                        <div className="d-flex align-items-center gap-2 mb-3">
                           <div className="bg-success-light p-1 rounded">
                             <Check size={14} className="text-success" />
                           </div>
                           <h6 className="fw-bold text-dark mb-0">{t('admin.appointments.serviceResultPhoto')}</h6>
                        </div>
                        <div className="row g-2">
                          {selectedEvent.servicePhotos && selectedEvent.servicePhotos.length > 0 ? (
                            selectedEvent.servicePhotos.map((photo, idx) => (
                              <div key={idx} className={selectedEvent.servicePhotos.length === 1 ? 'col-12' : 'col-6 col-md-4'}>
                                <div className="rounded-4 overflow-hidden border-2 border-light shadow-sm bg-light h-100">
                                  <img 
                                    src={`${API_BASE_URL}${photo}`} 
                                    alt={`Service Result ${idx + 1}`} 
                                    className="img-fluid w-100 h-100"
                                    style={{ minHeight: '150px', maxHeight: '300px', objectFit: 'cover', cursor: 'pointer' }}
                                    onClick={() => window.open(`${API_BASE_URL}${photo}`, '_blank')}
                                    onError={(e) => e.target.parentElement.style.display = 'none'}
                                  />
                                </div>
                              </div>
                            ))
                          ) : selectedEvent.servicePhoto && (
                            <div className="col-12">
                              <div className="rounded-4 overflow-hidden border-4 border-light shadow-sm bg-light">
                                <img 
                                  src={`${API_BASE_URL}${selectedEvent.servicePhoto}`} 
                                  alt="Service Result" 
                                  className="img-fluid w-100"
                                  style={{ maxHeight: '400px', objectFit: 'cover' }}
                                  onError={(e) => e.target.parentElement.style.display = 'none'}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {selectedEvent.delayMinutes > 0 && (
                      <div className="mt-3 bg-danger-light p-2 rounded-pill text-center border border-danger-subtle">
                        <p className="small text-danger fw-black uppercase mb-0 letter-spacing-1">
                          {t('admin.appointments.recordDelay', { count: selectedEvent.delayMinutes })}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Reschedule Modal */}
      <AnimatePresence>
        {showReschedule && selectedEvent && (
          <div key="admin-reschedule-root">
            <motion.div
              key="admin-reschedule-overlay"
              className="admin-reschedule-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReschedule(false)}
            />
            <div className="admin-reschedule-modal-container">
              <motion.div
                key="admin-reschedule-content"
                className="admin-reschedule-modal-content"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <div className="p-4">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3 className="h6 fw-black text-dark mb-0 uppercase">{t('myBookings.rescheduleModalTitle')}</h3>
                    <button type="button" className="btn-close shadow-none" onClick={() => setShowReschedule(false)} />
                  </div>

                  <div className="mb-4">
                    <label className="x-small fw-black text-muted mb-2 d-block uppercase letter-spacing-1">{t('myBookings.selectNewDate')}</label>
                    <input 
                      type="date" 
                      className="form-control rounded-3" 
                      value={rescheduleDate}
                      min={format(new Date(), 'yyyy-MM-dd')}
                      onChange={(e) => { setRescheduleDate(e.target.value); setRescheduleTimeSlot(null); }}
                    />
                  </div>

                  <div className="mb-4">
                    <label className="x-small fw-black text-muted mb-2 d-block uppercase letter-spacing-1">{t('myBookings.selectNewTime')}</label>
                    {isLoadingSlots ? (
                      <div className="text-center py-4">
                        <Loader2 size={20} className="animate-spin text-primary" />
                      </div>
                    ) : availableSlots.length === 0 ? (
                      <p className="text-center py-3 small text-muted italic">{t('myBookings.noSlots')}</p>
                    ) : (
                      <div className="admin-time-grid">
                        {availableSlots.map((slot, idx) => (
                          <button
                            key={idx}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => setRescheduleTimeSlot(slot.time)}
                            className={`admin-time-slot ${rescheduleTimeSlot === slot.time ? 'active' : ''} ${!slot.available ? 'disabled' : ''}`}
                          >
                            {slot.time}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="d-flex gap-2 pt-2">
                    <button type="button" className="btn btn-light flex-grow-1 rounded-pill small fw-bold" onClick={() => setShowReschedule(false)}>{t('common.cancel')}</button>
                    <button
                      type="button"
                      className="btn btn-primary flex-grow-1 rounded-pill fw-bold"
                      disabled={!rescheduleTimeSlot || isSubmitting}
                      onClick={handleAdminReschedule}
                    >
                      {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                      <span className="ms-1">{t('common.confirm')}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
