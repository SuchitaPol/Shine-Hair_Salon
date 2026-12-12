import React, { useState, useEffect } from 'react';
import { getAppointmentsByPhone, rescheduleAppointmentApi } from '../../api/appointmentApi';
import { getAvailableSlots } from '../../api/scheduleApi';
import { format, parse, startOfToday, addDays } from 'date-fns';
import {
  Search,
  Calendar as CalendarIcon,
  Clock,
  Scissors,
  X,
  Loader2,
  Info,
  Check,
  Phone,
  Sparkles,
  AlertCircle,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { AutoTranslate } from '../../components/common/AutoTranslate';
import Swal from 'sweetalert2';
import '@/styles/pages/customer/MyBookings.css';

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
  const { t } = useTranslation();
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
      setError(t('myBookings.errorValidPhone'));
      return;
    }
    setError(null);
    setIsLoading(true);
    setHasSearched(true);
    try {
      const data = await getAppointmentsByPhone(phoneNumber, true);
      setBookings(data);
      if (data.length === 0) {
        setError(t('myBookings.errorNoBookings'));
      }
    } catch (err) {
      setError(t('myBookings.errorFetchFailed'));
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
      const data = await getAppointmentsByPhone(phoneNumber);
      setBookings(data);
      closeRescheduleModal();
    } catch (err) {
      Swal.fire({
        title: t('myBookings.rescheduleError') || 'Reschedule Failed',
        text: err.response?.data?.message || err.message,
        icon: 'error',
        confirmButtonColor: '#000'
      });
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusInfo = (status) => {
    switch (status.toUpperCase()) {
      case 'PENDING': return { label: t('myBookings.status.pending'), color: 'status-pending', icon: <Clock size={14} /> };
      case 'CONFIRMED': return { label: t('myBookings.status.confirmed'), color: 'status-confirmed', icon: <Sparkles size={14} /> };
      case 'DELAYED': return { label: t('myBookings.status.delayed'), color: 'status-delayed', icon: <AlertCircle size={14} /> };
      case 'IN_PROGRESS': return { label: t('myBookings.status.inProgress'), color: 'status-in-progress', icon: <Loader2 size={14} className="animate-spin" /> };
      case 'COMPLETED': return { label: t('myBookings.status.completed'), color: 'status-completed', icon: <Check size={14} /> };
      case 'REJECTED': return { label: t('myBookings.status.rejected'), color: 'status-rejected', icon: <X size={14} /> };
      case 'CANCELLED': return { label: t('myBookings.status.cancelled'), color: 'status-cancelled', icon: <X size={14} /> };
      case 'AWAITING_PAYMENT': return { label: t('myBookings.status.awaitingPayment'), color: 'status-awaiting-payment', icon: <Info size={14} /> };
      default: return { label: status, color: 'status-default', icon: <Info size={14} /> };
    }
  };

  const hasGroomService = selectedBooking?.services?.some(s => s.name.toLowerCase().includes('groom'));
  const maxDays = (selectedBooking?.branch === 'Women' || hasGroomService) ? 90 : 7;
  const availableDates = Array.from({ length: maxDays }).map((_, i) => format(addDays(startOfToday(), i), 'yyyy-MM-dd'));

  return (
    <div className="my-bookings-page-wrapper">
      <div className="container-fluid px-md-5 position-relative">

        {/* Header Section */}
        <motion.div
          className="text-center mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="h2 fw-bold mb-2 my-bookings-title">{t('myBookings.manageTitle')}</h1>
          <p className="my-bookings-lead small mb-4">
            {t('myBookings.manageLead')}
          </p>

          <form onSubmit={handleSearch} className="px-3 mb-4">
            <div className="my-bookings-search-group">
              <div className="my-bookings-search-icon">
                <Phone size={18} />
              </div>
              <input
                type="tel"
                className="my-bookings-search-input"
                placeholder={t('myBookings.searchPlaceholder')}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
              />
              <button className="btn my-bookings-btn-search" type="submit" disabled={isLoading}>
                {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
                <span className="ms-2 d-none d-sm-inline">{t('myBookings.searchButton')}</span>
              </button>
            </div>
          </form>
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="my-bookings-error-msg"
            >
              <AlertCircle size={16} />
              <span className="small fw-bold">{error}</span>
            </motion.div>
          )}
        </motion.div>

        {/* Bookings List */}
        <AnimatePresence mode="wait">
          {bookings.length > 0 ? (
            <div key="bookings-container" className="mt-2">
              <div className="d-flex align-items-center justify-content-between mb-3 px-3">
                <h3 className="h6 fw-black text-dark mb-0 uppercase letter-spacing-1">{t('myBookings.foundBookings', { count: bookings.length })}</h3>
                <span className="text-muted small">{t('myBookings.mostRecent')}</span>
              </div>
              <motion.div
                className={`row g-3 px-3 ${bookings.length > 1 ? 'row-cols-1 row-cols-lg-2' : 'row-cols-1'}`}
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
                        whileHover={{ y: -3 }}
                      >
                        <div className="p-3">
                          <div className="row g-3 align-items-center">
                            <div className="col-md-7 my-bookings-card-left">
                              <div className="d-flex align-items-start gap-3">
                                <div className="my-bookings-date-box">
                                  <span className="month">{t(`common.monthsShort.${format(date, 'MMM').toLowerCase()}`)}</span>
                                  <span className="day">{format(date, 'dd')}</span>
                                </div>
                                <div className="flex-grow-1">
                                  <div className="d-flex align-items-center gap-2 mb-1">
                                    <span className={`badge my-bookings-status ${status.color}`}>
                                      {status.icon} {status.label}
                                    </span>
                                    <span className="badge my-bookings-branch-badge">
                                      {booking.branch === 'Both' 
                                        ? t('common.unisex') 
                                        : booking.branch === 'Men' 
                                          ? t('common.men') 
                                          : booking.branch === 'Women' 
                                            ? t('common.women') 
                                            : booking.branch}
                                    </span>
                                  </div>
                                  <h4 className="fw-bold text-dark mb-1 h6 uppercase">
                                    {t(`common.days.${format(date, 'eeee').toLowerCase()}`)}, {t(`common.months.${format(date, 'MMMM').toLowerCase()}`)} {format(date, 'dd, yyyy')}
                                  </h4>
                                  <p className="text-muted mb-2 d-flex align-items-center gap-2 small fw-bold">
                                    <Clock size={12} className="my-bookings-accent" /> {booking.timeSlot}
                                    <span className="mx-1 text-muted opacity-25">|</span>
                                    <User size={12} className="my-bookings-accent" /> 
                                    {booking.employee?.name ? (
                                      <AutoTranslate text={booking.employee.name} i18nKey={`admin.employees.stylistNames.${booking.employee.name.trim()}`} />
                                    ) : t('common.anyAvailableMaster')}
                                  </p>

                                  {booking.status.toUpperCase() === 'DELAYED' && (
                                    <div className="alert alert-danger py-2 px-3 x-small d-flex align-items-center gap-2 mb-2 border-0">
                                      <AlertCircle size={12} />
                                      <span>
                                        <strong>{t('myBookings.status.delayLabel')}</strong> {t('myBookings.status.delayedBy')} <strong>{booking.delayMinutes} {t('common.mins')}</strong>.
                                      </span>                                    </div>
                                  )}

                                  <div className="d-flex flex-wrap gap-1 mt-1">
                                    {booking.services?.map(service => (
                                      <span key={service.id} className="my-bookings-service-tag">
                                        <Scissors size={10} /> <AutoTranslate text={service.name} i18nKey={`services.items.${service.name}`} />
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="col-md-5 ps-md-3">
                              <div className="d-flex flex-column gap-2">
                                <div className="my-bookings-price-box">
                                  <div className="d-flex justify-content-between align-items-center mb-1">
                                    <span className="label">{t('myBookings.amount')}</span>
                                    <span className="paid-badge">₹{booking.amountPaid} {t('myBookings.paid')}</span>
                                  </div>
                                  <div className="d-flex align-items-end gap-1">
                                    <span className="amount">₹{booking.totalAmount}</span>
                                    <span className="approx">{t('myBookings.approx')}</span>
                                  </div>
                                </div>

                                {(booking.status.toUpperCase() === 'PENDING' || booking.status.toUpperCase() === 'CONFIRMED' || booking.status.toUpperCase() === 'DELAYED') && (
                                  <motion.button
                                    onClick={() => openRescheduleModal(booking)}
                                    className="btn my-bookings-btn-reschedule"
                                    whileHover={{ scale: 1.01 }}
                                    whileTap={{ scale: 0.99 }}
                                  >
                                    <CalendarIcon size={16} />
                                    <span>{t('myBookings.reschedule')}</span>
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
                  <Search size={40} />
                </div>
                <h4 className="fw-bold text-dark mb-1 h5">{t('myBookings.noBookings')}</h4>
                <p className="text-muted small">{t('myBookings.noBookingsDesc')}</p>
                <button
                  onClick={() => setPhoneNumber('')}
                  className="btn btn-link text-decoration-none mt-1 small"
                >
                  {t('myBookings.tryDifferent')}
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
            />
            <div className="my-bookings-modal-container">
              <motion.div
                key="modal-content"
                className="my-bookings-modal-content"
                initial={{ y: "20%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "20%", opacity: 0 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
              >
                <div className="p-4">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3 className="h6 fw-black text-dark mb-0 uppercase">{t('myBookings.rescheduleModalTitle')}</h3>
                    <button type="button" className="btn-close shadow-none" onClick={closeRescheduleModal} />
                  </div>

                  <div className="mb-4">
                    <label className="x-small fw-black text-muted mb-2 d-block uppercase letter-spacing-1">{t('myBookings.selectNewDate')}</label>
                    <div className="my-bookings-date-scroller-modal">
                      {availableDates.map((date) => {
                        const d = parse(date, 'yyyy-MM-dd', new Date());
                        const isSelected = selectedDate === date;
                        return (
                          <button
                            key={date}
                            type="button"
                            onClick={() => { setSelectedDate(date); setSelectedTimeSlot(null); }}
                            className={`my-bookings-modal-date-item ${isSelected ? 'active' : ''}`}
                          >
                            <span className="day-name">{t(`common.days.${format(d, 'eeee').toLowerCase()}`).substring(0, 3)}</span>
                            <span className="day-number">{format(d, 'dd')}</span>
                          </button>
                        );
                      })}
                    </div>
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
                    <button type="button" className="btn btn-light flex-grow-1 rounded-pill small fw-bold" onClick={closeRescheduleModal}>{t('common.cancel')}</button>
                    <button
                      type="button"
                      className="btn my-bookings-btn-confirm flex-grow-1"
                      disabled={!selectedTimeSlot || isSubmitting}
                      onClick={handleRescheduleSubmit}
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
