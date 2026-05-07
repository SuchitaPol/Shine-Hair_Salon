import React, { useState, useEffect } from 'react';
import { getAppointmentsByPhone, rescheduleAppointmentApi } from '../../api/appointmentApi';
import { getAvailableSlots } from '../../api/scheduleApi';
import { format, parse, startOfToday, addDays } from 'date-fns';
import {
  Search,
  Calendar as CalendarIcon,
  Clock,
  Scissors,
  ChevronRight,
  X,
  Loader2,
  Info,
  Check,
  Phone,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import '@/styles/pages/customer/MyBookings.css';

// Floating particle component for background animation
const FloatingParticles = () => {
  return (
    <div className="floating-particles">
      {[...Array(15)].map((_, i) => (
        <div key={i} className="particle" style={{
          '--delay': `${i * 0.5}s`,
          '--size': `${Math.random() * 30 + 10}px`,
          '--left': `${Math.random() * 100}%`,
          '--duration': `${Math.random() * 20 + 15}s`,
        }} />
      ))}
    </div>
  );
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 15
    }
  }
};

export const MyBookings = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Reschedule Modal State
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [selectedDate, setSelectedDate] = useState(format(startOfToday(), 'yyyy-MM-dd'));
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!phoneNumber || phoneNumber.length < 10) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }
    setError(null);
    setIsLoading(true);
    setHasSearched(true);
    try {
      const data = await getAppointmentsByPhone(phoneNumber);
      setBookings(data);
      if (data.length === 0) {
        setError("No bookings found for this phone number.");
      }
    } catch (err) {
      setError("Failed to fetch bookings. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const openRescheduleModal = (booking) => {
    setSelectedBooking(booking);
    setSelectedDate(format(startOfToday(), 'yyyy-MM-dd'));
    setSelectedTimeSlot(null);
    setRescheduleModalOpen(true);
  };

  const closeRescheduleModal = () => {
    setRescheduleModalOpen(false);
    setSelectedBooking(null);
    setSelectedTimeSlot(null);
  };

  // Fetch slots when date or branch changes
  useEffect(() => {
    if (rescheduleModalOpen && selectedBooking && selectedDate) {
      setIsLoadingSlots(true);
      getAvailableSlots(selectedBooking.branch, selectedDate)
        .then(slots => {
          setAvailableSlots(slots);
          // Auto-assign/suggest the first available slot
          const firstAvailable = slots.find(s => s.available);
          if (firstAvailable) {
            setSelectedTimeSlot(firstAvailable.time);
          }
        })
        .catch(err => console.error("Failed to fetch slots:", err))
        .finally(() => setIsLoadingSlots(false));
    }
  }, [selectedDate, selectedBooking, rescheduleModalOpen]);

  const handleRescheduleSubmit = async () => {
    if (!selectedTimeSlot) return;
    setIsSubmitting(true);
    try {
      await rescheduleAppointmentApi(selectedBooking.id, {
        newDate: selectedDate,
        newTimeSlot: selectedTimeSlot
      });
      // Refresh bookings
      const data = await getAppointmentsByPhone(phoneNumber);
      setBookings(data);
      closeRescheduleModal();
    } catch (err) {
      alert("Failed to reschedule. " + (err.response?.data?.message || err.message));
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusInfo = (status) => {
    switch (status.toUpperCase()) {
      case 'PENDING': return { label: 'Pending', color: 'status-pending', icon: <Clock size={14} /> };
      case 'CONFIRMED': return { label: 'Confirmed', color: 'status-confirmed', icon: <Sparkles size={14} /> };
      case 'DELAYED': return { label: 'Delayed', color: 'bg-danger text-white', icon: <AlertCircle size={14} /> };
      case 'IN_PROGRESS': return { label: 'In Progress', color: 'status-in-progress', icon: <Loader2 size={14} className="animate-spin" /> };
      case 'COMPLETED': return { label: 'Completed', color: 'status-completed', icon: <Check size={14} /> };
      case 'REJECTED': return { label: 'Rejected', color: 'status-rejected', icon: <X size={14} /> };
      case 'CANCELLED': return { label: 'Cancelled', color: 'status-cancelled', icon: <X size={14} /> };
      default: return { label: status, color: 'status-default', icon: <Info size={14} /> };
    }
  };

  // Generate 7 days for Men, 90 for Women/Groom
  const hasGroomService = selectedBooking?.services?.some(s => s.name.toLowerCase().includes('groom'));
  const maxDays = (selectedBooking?.branch === 'Women' || hasGroomService) ? 90 : 7;
  const availableDates = Array.from({ length: maxDays }).map((_, i) => format(addDays(startOfToday(), i), 'yyyy-MM-dd'));

  return (
    <div className="my-bookings-page-wrapper">
      <style>{`
        .my-bookings-page-wrapper {
          background-color: #F2F2F0 !important;
          min-height: 100vh;
          padding: 40px 0 !important;
        }
        .my-bookings-card {
          background-color: white !important;
          border-radius: 16px !important;
          border: 1px solid #eee !important;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05) !important;
          margin-bottom: 20px;
        }
        .my-bookings-title {
          color: #2E2E2E !important;
          font-weight: 900 !important;
        }
        .my-bookings-search-group {
          display: flex !important;
          background-color: white !important;
          padding: 8px 8px 8px 20px !important;
          max-width: 800px !important;
          margin: 0 auto !important;
          border-radius: 8px !important;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important;
        }
      `}</style>
      <FloatingParticles />

      <div className="container position-relative" style={{ maxWidth: '1400px' }}>

        {/* Header Section */}
        <motion.div
          className="text-center mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="display-4 fw-bold mb-3 my-bookings-title">Manage Your Bookings</h1>
          <p className="my-bookings-lead">
            Find your upcoming and past appointments by entering your registered phone number.
          </p>

          <form onSubmit={handleSearch} className="mt-4 px-3">
            <div className="my-bookings-search-group">
              <div className="my-bookings-search-icon">
                <Phone size={20} />
              </div>
              <input
                type="tel"
                className="my-bookings-search-input"
                placeholder="Enter your 10-digit number..."
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
              />
              <button className="btn my-bookings-btn-search" type="submit" disabled={isLoading}>
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                <span className="ms-2 d-none d-sm-inline">Find Bookings</span>
              </button>
            </div>
          </form>
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="my-bookings-error-msg"
            >
              <AlertCircle size={18} />
              <span className="small fw-bold">{error}</span>
            </motion.div>
          )}
        </motion.div>

        {/* Bookings List */}
        <AnimatePresence mode="wait">
          {bookings.length > 0 ? (
            <div key="bookings-container">
              <div className="d-flex align-items-center justify-content-between mb-4 px-3">
                <h3 className="h5 fw-bold text-dark mb-0">Found {bookings.length} Bookings</h3>
                <span className="text-muted small">Most recent first</span>
              </div>
              <motion.div
                className={`row g-4 px-3 ${bookings.length > 1 ? 'row-cols-1 row-cols-lg-2' : 'row-cols-1'}`}
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                key="bookings-list"
              >
                {bookings.map((booking) => {
                  const status = getStatusInfo(booking.status);
                  const date = parse(booking.appointmentDate, 'yyyy-MM-dd', new Date());

                  return (
                    <div className="col" key={booking.id}>
                      <motion.div
                        className="my-bookings-card h-100"
                        variants={itemVariants}
                        whileHover={{ y: -5 }}
                      >
                        <div className="p-3 p-md-4">
                          <div className="row g-3 align-items-center">
                            <div className="col-md-7 my-bookings-card-left">
                              <div className="d-flex align-items-start gap-4">
                                <div className="my-bookings-date-box">
                                  <span className="month">{format(date, 'MMM')}</span>
                                  <span className="day">{format(date, 'dd')}</span>
                                </div>
                                <div className="flex-grow-1">
                                  <div className="d-flex align-items-center gap-2 mb-2">
                                    <span className={`badge my-bookings-status ${status.color}`}>
                                      {status.icon} {status.label}
                                    </span>
                                    <span className="badge my-bookings-branch-badge">
                                      {booking.branch} Branch
                                    </span>
                                  </div>
                                  <h4 className="fw-bold text-dark mb-1 h5">{format(date, 'EEEE, MMMM dd, yyyy')}</h4>
                                  <p className="text-muted mb-3 d-flex align-items-center gap-2 small fw-medium">
                                    <Clock size={14} className="my-bookings-accent" /> {booking.timeSlot}
                                  </p>

                                  {booking.status.toUpperCase() === 'DELAYED' && (
                                    <div className="alert alert-danger py-2 px-3 small d-flex align-items-center gap-2 mb-3">
                                      <AlertCircle size={14} />
                                      <span>
                                        <strong>DELAY NOTICE:</strong> This appointment is delayed by approximately <strong>{booking.delayMinutes} mins</strong>.
                                      </span>
                                    </div>
                                  )}

                                  <div className="d-flex flex-wrap gap-2 mt-2">
                                    {booking.services?.map(service => (
                                      <span key={service.id} className="my-bookings-service-tag">
                                        <Scissors size={10} /> {service.name}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="col-md-5 ps-md-4">
                              <div className="d-flex flex-column gap-2">
                                <div className="my-bookings-price-box">
                                  <div className="d-flex justify-content-between align-items-center mb-1">
                                    <span className="label">Total Amount</span>
                                    <span className="paid-badge">₹{booking.amountPaid} Paid</span>
                                  </div>
                                  <div className="d-flex align-items-end gap-1">
                                    <span className="amount">₹{booking.totalAmount}</span>
                                    <span className="approx">approx.</span>
                                  </div>
                                </div>

                                {(booking.status.toUpperCase() === 'PENDING' || booking.status.toUpperCase() === 'CONFIRMED' || booking.status.toUpperCase() === 'DELAYED') && (
                                  <motion.button
                                    onClick={() => openRescheduleModal(booking)}
                                    className="btn my-bookings-btn-reschedule"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                  >
                                    <CalendarIcon size={18} />
                                    {booking.status.toUpperCase() === 'DELAYED' ? 'Reschedule Delay' : 'Reschedule Booking'}
                                  </motion.button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  );
                })}
              </motion.div>
            </div>
          ) : hasSearched && !isLoading ? (
            <motion.div
              className="text-center py-5 px-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              key="no-results"
            >
              <div className="my-bookings-empty-card">
                <div className="icon-wrapper">
                  <Search size={48} />
                </div>
                <h4 className="fw-bold text-dark mb-2">No Bookings Found</h4>
                <p className="text-muted small">We couldn't find any appointments linked to this phone number. Please double check the number.</p>
                <button
                  onClick={() => setPhoneNumber('')}
                  className="btn btn-link text-decoration-none mt-2"
                >
                  Try a different number
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

      </div>

      {/* Reschedule Modal */}
      <AnimatePresence>
        {rescheduleModalOpen && selectedBooking && (
          <div key="reschedule-modal-root">
            <motion.div
              key="modal-overlay"
              className="my-bookings-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeRescheduleModal}
              style={{ pointerEvents: 'auto' }}
            />
            <motion.div
              key="modal-content"
              className="my-bookings-modal-container"
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              style={{ pointerEvents: 'none' }}
            >
              <div className="modal-dialog modal-dialog-centered" style={{ pointerEvents: 'auto' }}>
                <div className="my-bookings-modal-content">
                  <div className="p-4">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <h3 className="h5 fw-black text-dark mb-0">Reschedule</h3>
                      <button type="button" className="btn-close shadow-none" onClick={closeRescheduleModal} />
                    </div>

                    {/* Date Selection */}
                    <div className="mb-4">
                      <label className="small fw-bold text-muted mb-2 d-block">Select New Date</label>
                      <div className="my-bookings-date-scroller-modal">
                        {availableDates.map((date, idx) => {
                          const d = parse(date, 'yyyy-MM-dd', new Date());
                          const isSelected = selectedDate === date;
                          return (
                            <button
                              key={date}
                              type="button"
                              onClick={() => { setSelectedDate(date); setSelectedTimeSlot(null); }}
                              className={`my-bookings-modal-date-item ${isSelected ? 'active' : ''}`}
                            >
                              <span className="day-name">{format(d, 'EEE')}</span>
                              <span className="day-number">{format(d, 'dd')}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Time Selection */}
                    <div className="mb-4">
                      <label className="small fw-bold text-muted mb-2 d-block">Select New Time</label>
                      {isLoadingSlots ? (
                        <div className="text-center py-4">
                          <Loader2 size={20} className="animate-spin text-primary" />
                        </div>
                      ) : availableSlots.length === 0 ? (
                        <p className="my-bookings-no-slots">No slots available for this date.</p>
                      ) : (
                        <div className="my-bookings-modal-time-grid">
                          {availableSlots.map((slot, idx) => (
                            <button
                              key={idx}
                              type="button"
                              disabled={!slot.available}
                              onClick={() => setSelectedTimeSlot(slot.time)}
                              className={`my-bookings-modal-time-slot ${selectedTimeSlot === slot.time ? 'active' : ''} ${!slot.available ? 'disabled' : ''}`}
                            >
                              {slot.time}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="d-flex gap-2 pt-2">
                      <button type="button" className="btn btn-light rounded-pill flex-grow-1" onClick={closeRescheduleModal}>Cancel</button>
                      <button
                        type="button"
                        className="btn my-bookings-btn-confirm flex-grow-1"
                        disabled={!selectedTimeSlot || isSubmitting}
                        onClick={handleRescheduleSubmit}
                      >
                        {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                        <span className="ms-1">Confirm Reschedule</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
