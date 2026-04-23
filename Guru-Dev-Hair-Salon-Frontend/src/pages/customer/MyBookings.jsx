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
import '../../styles/pages/customer/Booking.css';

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
        .then(slots => setAvailableSlots(slots))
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
    switch(status.toUpperCase()) {
      case 'PENDING': return { label: 'Pending', color: 'bg-warning', icon: <Clock size={14} /> };
      case 'CONFIRMED': return { label: 'Confirmed', color: 'bg-success', icon: <Sparkles size={14} /> };
      case 'REJECTED': return { label: 'Rejected', color: 'bg-danger', icon: <X size={14} /> };
      case 'CANCELLED': return { label: 'Cancelled', color: 'bg-secondary', icon: <X size={14} /> };
      default: return { label: status, color: 'bg-light text-dark', icon: <Info size={14} /> };
    }
  };

  // Generate 7 days for Men, 90 for Women/Groom
  const hasGroomService = selectedBooking?.services?.some(s => s.name.toLowerCase().includes('groom'));
  const maxDays = (selectedBooking?.branch === 'Women' || hasGroomService) ? 90 : 7;
  const availableDates = Array.from({ length: maxDays }).map((_, i) => format(addDays(startOfToday(), i), 'yyyy-MM-dd'));

  return (
    <div className="booking-container min-vh-100 py-5">
      <FloatingParticles />
      
      <div className="container position-relative z-index-2" style={{ maxWidth: '900px' }}>
        
        {/* Header Section */}
        <motion.div 
          className="text-center mb-5"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-bold text-uppercase mb-3 tracking-wider">Customer Portal</span>
          <h1 className="display-4 fw-bold mb-3 gradient-text">Manage Your Bookings</h1>
          <p className="text-muted lead mx-auto" style={{ maxWidth: '600px' }}>
            Find your upcoming and past appointments by entering your registered phone number.
          </p>
          
          <form onSubmit={handleSearch} className="mt-5 px-3">
            <div className="input-group-premium shadow-lg mx-auto" style={{ maxWidth: '550px' }}>
              <div className="input-icon-wrapper">
                <Phone size={20} />
              </div>
              <input 
                type="tel" 
                className="input-custom" 
                placeholder="Enter your 10-digit number..."
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
              />
              <button className="btn-premium py-2 px-4 ms-2 my-2" type="submit" disabled={isLoading}>
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                <span className="ms-2 d-none d-sm-inline">Find Bookings</span>
              </button>
            </div>
          </form>
          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 p-3 bg-danger bg-opacity-10 text-danger rounded-4 d-inline-flex align-items-center gap-2 mx-auto"
            >
              <AlertCircle size={18} />
              <span className="small fw-bold">{error}</span>
            </motion.div>
          )}
        </motion.div>

        {/* Bookings List */}
        <AnimatePresence mode="wait">
          {bookings.length > 0 ? (
            <motion.div 
              className="d-grid gap-4 px-3"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              key="bookings-list"
            >
              <div className="d-flex align-items-center justify-content-between mb-2">
                <h3 className="h5 fw-bold text-dark mb-0">Found {bookings.length} Bookings</h3>
                <span className="text-muted small">Most recent first</span>
              </div>
              {bookings.map((booking) => {
                const status = getStatusInfo(booking.status);
                const date = parse(booking.appointmentDate, 'yyyy-MM-dd', new Date());
                
                return (
                  <motion.div 
                    key={booking.id} 
                    className="booking-card border-0"
                    variants={itemVariants}
                    whileHover={{ y: -5, boxShadow: "var(--shadow-hover)" }}
                  >
                    <div className="p-4 p-md-5">
                      <div className="row g-4 align-items-center">
                        <div className="col-md-7 border-md-end pe-md-4">
                          <div className="d-flex align-items-start gap-4">
                            <div className="d-none d-sm-flex flex-column align-items-center justify-content-center bg-light p-3 rounded-4 border" style={{ minWidth: '70px' }}>
                              <span className="small fw-bold text-muted text-uppercase">{format(date, 'MMM')}</span>
                              <span className="h3 fw-black mb-0 text-dark">{format(date, 'dd')}</span>
                            </div>
                            <div className="flex-grow-1">
                              <div className="d-flex align-items-center gap-2 mb-2">
                                <span className={`badge ${status.color} rounded-pill d-flex align-items-center gap-1 px-3 py-2 fw-bold text-uppercase x-small`}>
                                  {status.icon} {status.label}
                                </span>
                                <span className="badge bg-light text-muted border rounded-pill px-3 py-2 fw-bold text-uppercase x-small">
                                  {booking.branch} Branch
                                </span>
                              </div>
                              <h4 className="fw-bold text-dark mb-1 h5 d-sm-none">{format(date, 'EEEE, MMM dd, yyyy')}</h4>
                              <h4 className="fw-bold text-dark mb-1 h5 d-none d-sm-block">{format(date, 'EEEE, MMMM dd, yyyy')}</h4>
                              <p className="text-muted mb-3 d-flex align-items-center gap-2 small fw-medium">
                                <Clock size={14} className="text-primary" /> {booking.timeSlot}
                              </p>
                              
                              <div className="d-flex flex-wrap gap-2 mt-2">
                                {booking.services?.map(service => (
                                  <span key={service.id} className="badge bg-light text-secondary border px-2 py-1 small fw-normal d-flex align-items-center gap-1">
                                    <Scissors size={10} /> {service.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="col-md-5 ps-md-4">
                          <div className="d-flex flex-column gap-3">
                            <div className="bg-light p-3 rounded-4 border">
                              <div className="d-flex justify-content-between align-items-center mb-1">
                                <span className="small text-muted fw-bold text-uppercase x-small tracking-wider">Total Amount</span>
                                <span className="badge bg-white text-dark border rounded-pill x-small fw-bold">₹{booking.amountPaid} Paid</span>
                              </div>
                              <div className="d-flex align-items-end gap-1">
                                <span className="h2 fw-black mb-0 text-dark">₹{booking.totalAmount}</span>
                                <span className="small text-muted mb-1 pb-1">approx.</span>
                              </div>
                            </div>
                            
                            {(booking.status.toUpperCase() === 'PENDING' || booking.status.toUpperCase() === 'CONFIRMED') && (
                              <motion.button 
                                onClick={() => openRescheduleModal(booking)}
                                className="btn btn-outline-dark rounded-4 py-3 fw-bold d-flex align-items-center justify-content-center gap-2 transition"
                                whileHover={{ backgroundColor: "var(--salon-text-dark)", color: "white" }}
                                whileTap={{ scale: 0.98 }}
                              >
                                <CalendarIcon size={18} />
                                Reschedule Booking
                              </motion.button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : hasSearched && !isLoading ? (
            <motion.div 
              className="text-center py-5 px-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              key="no-results"
            >
              <div className="bg-white p-5 rounded-5 shadow-sm border mx-auto" style={{ maxWidth: '400px' }}>
                <div className="bg-light p-4 rounded-circle d-inline-flex mb-4">
                  <Search size={48} className="text-muted opacity-50" />
                </div>
                <h4 className="fw-bold text-dark mb-2">No Bookings Found</h4>
                <p className="text-muted small">We couldn't find any appointments linked to this phone number. Please double check the number.</p>
                <button 
                  onClick={() => setPhoneNumber('')} 
                  className="btn btn-link text-primary fw-bold text-decoration-none mt-2"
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
          <>
            <motion.div 
              className="position-fixed top-0 start-0 w-100 h-100" 
              style={{ zIndex: 1040, background: 'rgba(255,255,255,0.4)', backdropFilter: 'blur(8px)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeRescheduleModal}
            />
            <motion.div 
              className="modal fade show d-block" 
              tabIndex="-1" 
              style={{ zIndex: 1050, pointerEvents: 'none' }}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
            >
              <div className="modal-dialog modal-dialog-centered px-3" style={{ maxWidth: '460px', pointerEvents: 'auto' }}>
                <div className="booking-card border-0 rounded-5 w-100 shadow-2xl overflow-hidden">
                  <div className="p-4">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <h3 className="h5 fw-black text-dark mb-0">Reschedule</h3>
                      <button type="button" className="btn-close shadow-none" onClick={closeRescheduleModal} />
                    </div>
                    
                    {/* Date Selection */}
                    <div className="mb-4">
                      <div className="date-scroller">
                        {availableDates.map((date, idx) => {
                          const d = parse(date, 'yyyy-MM-dd', new Date());
                          const isSelected = selectedDate === date;
                          return (
                            <button
                              key={date}
                              onClick={() => { setSelectedDate(date); setSelectedTimeSlot(null); }}
                              className={`date-item ${isSelected ? 'active' : ''}`}
                              style={{ minWidth: '4rem', padding: '0.6rem 0.4rem', borderRadius: '1rem' }}
                            >
                              <span className="x-small opacity-75" style={{ fontSize: '0.6rem' }}>{format(d, 'EEE')}</span>
                              <span className="fw-bold h6 mb-0">{format(d, 'dd')}</span>
                              {isSelected && (
                                <motion.div layoutId="miniIndicator" className="position-absolute bottom-1 w-25 h-1 bg-white rounded-pill" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Time Selection - Flat Grid */}
                    <div className="mb-4">
                      {isLoadingSlots ? (
                        <div className="text-center py-4">
                          <Loader2 size={20} className="animate-spin text-primary" />
                        </div>
                      ) : availableSlots.length === 0 ? (
                        <p className="text-center text-muted x-small py-3 border rounded-3 bg-light">No slots available</p>
                      ) : (
                        <div className="time-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '0.4rem' }}>
                          {availableSlots.map((slot, idx) => (
                            <button
                              key={idx}
                              disabled={!slot.available}
                              onClick={() => setSelectedTimeSlot(slot.time)}
                              className={`time-slot border-0 py-2 ${selectedTimeSlot === slot.time ? 'active' : ''} ${!slot.available ? 'disabled-slot' : ''}`}
                              style={{ fontSize: '0.7rem', borderRadius: '0.75rem' }}
                            >
                              {slot.time}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="d-flex gap-2 pt-2">
                      <button className="btn btn-light rounded-pill px-4 flex-grow-1 x-small fw-bold py-2" onClick={closeRescheduleModal}>Cancel</button>
                      <button 
                        className="btn-premium px-4 flex-grow-1 d-flex align-items-center justify-content-center gap-2 py-2"
                        disabled={!selectedTimeSlot || isSubmitting}
                        onClick={handleRescheduleSubmit}
                        style={{ borderRadius: '50px', fontSize: '0.8rem' }}
                      >
                        {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                        Confirm
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
