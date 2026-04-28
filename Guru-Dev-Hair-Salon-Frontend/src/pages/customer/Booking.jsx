import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router';
import { useSalonStore } from '../../store';
import { format, addDays, startOfToday, parse } from 'date-fns';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  User,
  Scissors,
  Loader2,
  ChevronDown,
  ChevronLeft,
  QrCode,
  Calendar as CalendarIcon,
  Phone,
  Sparkles,
  ArrowRight,
  MapPin,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

import { getAllServices } from '../../api/salonServiceApi';
import { getAllEmployees } from '../../api/employeeApi';
import { createAppointment, getAllAppointments } from '../../api/appointmentApi';
import { getAvailableSlots } from '../../api/scheduleApi';
import '../../styles/pages/customer/Booking.css';

// Employees are now fetched dynamically from the backend API

// Removed static generateTimeSlots


export const Booking = () => {
  const { services, setServices, employees, setEmployees, appointments, setAppointments, bookAppointment } = useSalonStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const stepRef = useRef(null);

  const step = searchParams.get('step') || '1';
  const isBooked = step === 'success';

  const goToStep = (nextStep) => {
    setSearchParams({ step: nextStep.toString() });
  };

  // State initialization with persistence from sessionStorage
  const [selectedBranch, setSelectedBranch] = useState(() => sessionStorage.getItem('booking_branch') || null);
  const [selectedServiceIds, setSelectedServiceIds] = useState(() => {
    const saved = sessionStorage.getItem('booking_serviceIds');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(() => sessionStorage.getItem('booking_employeeId') || '');
  const [selectedDate, setSelectedDate] = useState(() => sessionStorage.getItem('booking_date') || format(startOfToday(), 'yyyy-MM-dd'));
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(() => sessionStorage.getItem('booking_timeSlot') || null);
  const [formData, setFormData] = useState(() => {
    const saved = sessionStorage.getItem('booking_formData');
    return saved ? JSON.parse(saved) : { name: '', phone: '' };
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({ name: '', phone: '' });
  const [bookingError, setBookingError] = useState(null);
  const [hoveredService, setHoveredService] = useState(null);

  const [availableSlots, setAvailableSlots] = useState([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isEmployeeDropdownOpen, setIsEmployeeDropdownOpen] = useState(false);

  // Sync state to sessionStorage
  useEffect(() => {
    if (selectedBranch) sessionStorage.setItem('booking_branch', selectedBranch);
    sessionStorage.setItem('booking_serviceIds', JSON.stringify(selectedServiceIds));
    sessionStorage.setItem('booking_employeeId', selectedEmployeeId);
    sessionStorage.setItem('booking_date', selectedDate);
    if (selectedTimeSlot) sessionStorage.setItem('booking_timeSlot', selectedTimeSlot);
    sessionStorage.setItem('booking_formData', JSON.stringify(formData));
  }, [selectedBranch, selectedServiceIds, selectedEmployeeId, selectedDate, selectedTimeSlot, formData]);

  // Validation Patterns
  const nameRegex = /^[a-zA-Z\s]*$/;
  const phoneRegex = /^[6-9]\d{9}$/;

  const handleNameChange = (e) => {
    const value = e.target.value;
    if (nameRegex.test(value)) {
      setFormData({ ...formData, name: value });
      setErrors({ ...errors, name: '' });
    } else {
      setErrors({ ...errors, name: 'Name should only contain letters' });
    }
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData({ ...formData, phone: value });

    if (value.length > 0 && !/^[6-9]/.test(value)) {
      setErrors({ ...errors, phone: 'Invalid phone number' });
    } else if (value.length > 0 && value.length < 10) {
      setErrors({ ...errors, phone: 'Phone number must be exactly 10 digits' });
    } else {
      setErrors({ ...errors, phone: '' });
    }
  };

  const isFormValid = () => {
    return (
      formData.name.trim().length > 0 &&
      phoneRegex.test(formData.phone) &&
      !errors.name &&
      !errors.phone
    );
  };

  useEffect(() => {
    if (!searchParams.get('step')) {
      goToStep(1);
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [srvData, empData, apptData] = await Promise.all([
          getAllServices(),
          getAllEmployees(),
          getAllAppointments()
        ]);
        setServices(srvData);
        setEmployees(empData);
        setAppointments(apptData);
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [setServices, setEmployees, setAppointments]);

  useEffect(() => {
    if (selectedBranch && selectedDate) {
      setIsLoadingSlots(true);
      getAvailableSlots(selectedBranch, selectedDate)
        .then(slots => {
          setAvailableSlots(slots);
        })
        .catch(err => console.error('Failed to fetch slots:', err))
        .finally(() => setIsLoadingSlots(false));
    }
  }, [selectedBranch, selectedDate, step]);

  useEffect(() => {
    if (isBooked) {
      // Clear persistence on success
      sessionStorage.removeItem('booking_branch');
      sessionStorage.removeItem('booking_serviceIds');
      sessionStorage.removeItem('booking_employeeId');
      sessionStorage.removeItem('booking_date');
      sessionStorage.removeItem('booking_timeSlot');
      sessionStorage.removeItem('booking_formData');

      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFC81E', '#E87F24', '#73A5CA']
      });
      setTimeout(() => {
        confetti({
          particleCount: 100,
          spread: 100,
          origin: { y: 0.5, x: 0.3 },
          colors: ['#FFC81E', '#E87F24', '#73A5CA']
        });
      }, 200);
      setTimeout(() => {
        confetti({
          particleCount: 100,
          spread: 100,
          origin: { y: 0.5, x: 0.7 },
          colors: ['#FFC81E', '#E87F24', '#73A5CA']
        });
      }, 400);
    }
  }, [isBooked]);

  // Handle back button behavior
  useEffect(() => {
    const handlePopState = (event) => {
      // If we are at success and user hits back, go home
      if (isBooked) {
        navigate('/', { replace: true });
        return;
      }

      // If we were at step 1 and hit back, go home
      if (step === '1') {
        navigate('/', { replace: true });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isBooked, step, navigate]);

  const selectedServices = services.filter(s => selectedServiceIds.includes(s.id));

  const getAvailableDatesCount = () => {
    if (selectedBranch === 'Men') {
      const hasGroomService = selectedServices.some(s => s.name.toLowerCase().includes('groom'));
      return hasGroomService ? 90 : 7;
    }
    if (selectedBranch === 'Women') return 90; // 3 months
    return 14;
  };

  const availableDates = Array.from({ length: getAvailableDatesCount() }).map((_, i) => format(addDays(startOfToday(), i), 'yyyy-MM-dd'));

  const toggleService = (id) => {
    setSelectedServiceIds(prev =>
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const advanceAmount = totalPrice / 2;

  // Filter employees by selected branch
  const branchEmployees = employees.filter(emp =>
    !selectedBranch || emp.branch === selectedBranch || emp.branch === 'Both'
  );

  const availableServices = services.filter(s =>
    selectedBranch ? s.branch === selectedBranch || s.branch === 'Both' : true
  );

  const handleBookingSubmit = async () => {
    if (selectedBranch && selectedServiceIds.length > 0 && selectedDate && selectedTimeSlot && formData.name && formData.phone) {
      setIsSubmitting(true);
      setBookingError(null);
      try {
        const newApptRequest = {
          customerName: formData.name,
          phoneNumber: formData.phone,
          serviceIds: selectedServiceIds,
          branch: selectedBranch,
          appointmentDate: selectedDate,
          timeSlot: selectedTimeSlot,
          totalAmount: totalPrice,
          amountPaid: advanceAmount,
          employeeId: selectedEmployeeId ? parseInt(selectedEmployeeId) : null
        };
        const saved = await createAppointment(newApptRequest);
        bookAppointment(saved);
        setSearchParams({ step: 'success' }, { replace: true });
      } catch (err) {
        console.error('Booking failed:', err);
        const data = err.response?.data;

        if (data && typeof data === 'object' && !data.message) {
          // Handle field-specific validation errors (e.g. from GlobalExceptionHandler)
          const newFieldErrors = { name: '', phone: '' };
          if (data.customerName) newFieldErrors.name = data.customerName;
          if (data.phoneNumber) newFieldErrors.phone = data.phoneNumber;

          if (newFieldErrors.name || newFieldErrors.phone) {
            setErrors(newFieldErrors);
            goToStep(4); // Go back to the details step if there are validation errors
            setBookingError("Please correct the errors in your information.");
          } else {
            setBookingError('An unexpected error occurred. Please try again.');
          }
        } else {
          // Handle general business logic errors (message from backend)
          setBookingError(data?.message || 'Booking failed. Please try again or select a different date.');
        }
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const steps = [
    { num: 1, title: 'Branch', icon: MapPin },
    { num: 2, title: 'Services', icon: Scissors },
    { num: 3, title: 'Schedule', icon: CalendarIcon },
    { num: 4, title: 'Details', icon: User },
    { num: 5, title: 'Payment', icon: ShieldCheck },
  ];

  // Animation variants
  const pageVariants = {
    initial: { opacity: 0, x: 20, y: 10 },
    animate: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1],
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    },
    exit: {
      opacity: 0,
      x: -20,
      y: -10,
      transition: {
        duration: 0.3,
        ease: [0.22, 1, 0.36, 1]
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.4,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  if (isBooked) {
    return (
      <div className="booking-page-wrapper">
        <div className="container py-5">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
            className="row justify-content-center"
          >
            <div className="col-lg-7">
              <div className="booking-success-card">
                <div className="booking-success-header">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="booking-success-icon"
                  >
                    <CheckCircle2 size={40} strokeWidth={2.5} />
                  </motion.div>
                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="h2 fw-black mb-2 uppercase letter-spacing-1"
                  >
                    PRECISION RESERVED
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-muted mb-0 uppercase small fw-bold letter-spacing-1"
                  >
                    YOUR SESSION IS SECURED FOR <span className="text-dark">{formData.name}</span>
                  </motion.p>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="booking-success-details p-4"
                >
                  <div className="booking-success-table-container border-dark border-opacity-10 border rounded-2 overflow-hidden mb-5">
                    <div className="booking-success-table-row border-bottom border-dark border-opacity-10 d-flex">
                      <div className="booking-table-label p-3 border-end border-dark border-opacity-10 fw-black">CLIENT</div>
                      <div className="booking-table-value p-3 flex-grow-1 uppercase">{formData.name}</div>
                    </div>
                    <div className="booking-success-table-row border-bottom border-dark border-opacity-10 d-flex">
                      <div className="booking-table-label p-3 border-end border-dark border-opacity-10 fw-black">STUDIO</div>
                      <div className="booking-table-value p-3 flex-grow-1 uppercase">{selectedBranch === 'Men' ? 'ELITE GROOMING' : 'PREMIUM STYLING'}</div>
                    </div>
                    <div className="booking-success-table-row border-bottom border-dark border-opacity-10 d-flex">
                      <div className="booking-table-label p-3 border-end border-dark border-opacity-10 fw-black">SCHEDULE</div>
                      <div className="booking-table-value p-3 flex-grow-1 uppercase">
                        <span className="fw-black">{format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'dd MMM yyyy')}</span>
                        <span className="mx-2 opacity-50">@</span>
                        <span className="fw-black text-danger">{selectedTimeSlot}</span>
                      </div>
                    </div>
                    <div className="booking-success-table-row border-bottom border-dark border-opacity-10 d-flex">
                      <div className="booking-table-label p-3 border-end border-dark border-opacity-10 fw-black">SERVICES</div>
                      <div className="booking-table-value p-3 flex-grow-1">
                        <div className="d-flex flex-wrap gap-2">
                          {selectedServices.map(s => (
                            <span key={s.id} className="badge bg-dark text-white px-3 py-2 uppercase fw-black small-tag">{s.name}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="booking-success-table-row d-flex bg-dark bg-opacity-5">
                      <div className="booking-table-label p-3 border-end border-dark border-opacity-10 fw-black">DEPOSIT PAID</div>
                      <div className="booking-table-value p-3 flex-grow-1 h4 mb-0 fw-black text-danger">₹{advanceAmount}</div>
                    </div>
                  </div>

                  <div className="text-center">
                    <button onClick={() => navigate('/')} className="btn booking-btn-primary px-5 py-3 uppercase fw-black letter-spacing-1">
                      RETURN TO DASHBOARD
                    </button>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page-wrapper">
      <div className="container pt-1 pb-3">
        <div className="row justify-content-center">
          <div className="col-lg-12">

            <AnimatePresence>
              {step === '1' && (
                <motion.header
                  initial={{ opacity: 0, y: -30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -30 }}
                  transition={{ duration: 0.4 }}
                  className="booking-header text-center mb-3"
                >
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <h1 className="h2 mb-2 booking-gradient-text uppercase fw-black">BOOK SESSIONS</h1>
                    <p className="text-secondary small font-weight-bold">TECHNICAL PRECISION • ELITE STYLING</p>
                  </motion.div>
                </motion.header>
              )}
            </AnimatePresence>

            {/* Enhanced Progress Tracker */}
            <motion.div
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className="booking-progress-track mb-3"
            >
              <div className="booking-progress-line-inner">
                <motion.div
                  className="booking-progress-track-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                />
              </div>
              {steps.map((s) => {
                const StepIcon = s.icon;
                const isCompleted = step > s.num;
                const isActive = step >= s.num;
                
                return (
                  <motion.div
                    key={s.num}
                    variants={itemVariants}
                    whileHover={isActive ? { scale: 1.05 } : {}}
                    className={`booking-progress-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
                  >
                    <div className="booking-step-circle">
                      {isCompleted ? (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring" }}
                        >
                          <CheckCircle2 size={20} strokeWidth={3} />
                        </motion.div>
                      ) : (
                        <StepIcon size={20} strokeWidth={isActive ? 2.5 : 2} />
                      )}
                    </div>
                    <span className="booking-step-label">{s.title.toUpperCase()}</span>
                  </motion.div>
                );
              })}
            </motion.div>

            <motion.div
              ref={stepRef}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="booking-main-card"
            >
              {bookingError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="alert booking-alert-danger mb-4 d-flex align-items-center gap-2"
                >
                  <ShieldCheck size={20} />
                  {bookingError}
                </motion.div>
              )}

              <AnimatePresence mode="wait">
                {/* Step 1: Branch Selection */}
                {step === '1' && (
                  <motion.div
                    key="step1"
                    variants={pageVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="row g-4"
                  >
                    <div className="col-12 mb-2">
                        <motion.h2 variants={itemVariants} className="fw-black h5 mb-3 uppercase">
                        SELECT STUDIO
                      </motion.h2>
                    </div>
                    {['Men', 'Women'].map((branch) => (
                      <motion.div
                        key={branch}
                        variants={itemVariants}
                        whileHover={{ y: -5 }}
                        whileTap={{ scale: 0.98 }}
                        className="col-md-6"
                      >
                        <button
                          onClick={() => { setSelectedBranch(branch); goToStep(2); }}
                          className={`booking-branch-button w-100 text-center ${selectedBranch === branch ? 'active' : ''}`}
                        >
                          <motion.div
                            className="booking-branch-icon-box mx-auto"
                          >
                            <User size={32} />
                          </motion.div>
                          <h3 className="fw-black h6 mb-1 uppercase">{branch === 'Men' ? 'ELITE GROOMING' : 'PREMIUM STYLING'}</h3>
                          <p className="text-muted small mb-2 font-weight-bold">
                            {branch === 'Men' ? 'TECHNICAL BARBERING • CLINICAL SKINCARE' : 'MASTER STYLING • TECHNICAL COLOR'}
                          </p>
                          <p className="text-dark small mb-0 d-flex align-items-center justify-content-center gap-2 font-weight-black">
                            <Clock size={16} className="text-danger" />
                            {branch === 'Men' ? '7-DAY ADVANCE (3 MONTHS GROOMING)' : '3-MONTH ADVANCE'}
                          </p>
                          <motion.div
                            className="mt-2 text-danger fw-black d-flex align-items-center justify-content-center gap-2 uppercase letter-spacing-1"
                          >
                            SELECT STUDIO <ArrowRight size={18} />
                          </motion.div>
                        </button>
                      </motion.div>
                    ))}
                  </motion.div>
                )}

                {/* Step 2: Service Selection */}
                {step === '2' && (
                  <motion.div
                    key="step2"
                    variants={pageVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <div className="d-flex align-items-center gap-3 mb-5">
                      <motion.button
                        whileHover={{ x: -3 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => goToStep(1)}
                        className="btn btn-link text-dark p-0"
                      >
                        <ChevronLeft size={32} />
                      </motion.button>
                      <h2 className="fw-black h5 mb-0 uppercase">SELECT SERVICES</h2>
                    </div>

                    <div className="row g-3">
                      {availableServices.map((service) => {
                        const isSelected = selectedServiceIds.includes(service.id);
                        return (
                          <motion.div
                            key={service.id}
                            variants={itemVariants}
                            className="col-md-4"
                            onHoverStart={() => setHoveredService(service.id)}
                            onHoverEnd={() => setHoveredService(null)}
                          >
                            <div
                              onClick={() => toggleService(service.id)}
                              className={`booking-service-card h-100 ${isSelected ? 'selected' : ''}`}
                            >
                              <div className="d-flex justify-content-between align-items-start">
                                <div className="d-flex gap-3">
                                  <motion.div
                                    className="booking-checkbox-custom"
                                    animate={isSelected ? { scale: [1, 1.1, 1] } : {}}
                                  >
                                    {isSelected && (
                                      <CheckCircle2 size={14} className="text-white" strokeWidth={4} />
                                    )}
                                  </motion.div>
                                  <div>
                                    <h4 className="fw-black h6 mb-1 uppercase">{service.name}</h4>
                                    <div className="text-muted small d-flex align-items-center gap-2 font-weight-bold">
                                      <Clock size={12} className="text-danger" /> {service.duration} MINS
                                    </div>
                                  </div>
                                </div>
                                <div className="booking-price-tag">
                                  ₹{service.price}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    {selectedServiceIds.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-3 booking-request-container"
                      >
                        <div className="mb-3">
                          <label className="booking-form-label">
                            REQUEST MASTER TECHNICIAN (OPTIONAL)
                          </label>
                          <div
                            className={`booking-input-group-premium ${isEmployeeDropdownOpen ? 'active' : ''}`}
                            onClick={() => setIsEmployeeDropdownOpen(!isEmployeeDropdownOpen)}
                          >
                            <div className="booking-input-icon"><User size={24} /></div>
                            <div className="position-relative w-100 d-flex align-items-center justify-content-between">
                              <div className="fw-black uppercase text-truncate pe-2">
                                {selectedEmployeeId
                                  ? (() => {
                                    const emp = branchEmployees.find(e => e.id.toString() === selectedEmployeeId);
                                    return emp ? `${emp.name} — ${emp.role}` : "CHOOSE YOUR PREFERRED STYLIST";
                                  })()
                                  : "CHOOSE YOUR PREFERRED STYLIST"}
                              </div>
                              <div className="text-dark">
                                <motion.div animate={{ rotate: isEmployeeDropdownOpen ? 180 : 0 }}>
                                  <ChevronDown size={22} />
                                </motion.div>
                              </div>
                            </div>
                          </div>

                          <AnimatePresence>
                            {isEmployeeDropdownOpen && (
                              <motion.div
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -5 }}
                                className="booking-employee-dropdown"
                              >
                                <button
                                  className={`booking-employee-option ${!selectedEmployeeId ? 'selected' : ''}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedEmployeeId('');
                                    setIsEmployeeDropdownOpen(false);
                                  }}
                                >
                                  <div className="booking-employee-option-avatar bg-dark">
                                    <Scissors size={16} />
                                  </div>
                                  <div className="booking-employee-option-info">
                                    <span className="booking-employee-option-name uppercase fw-black">Any Available Master</span>
                                    <span className="booking-employee-option-role uppercase small opacity-70">Technically assigned</span>
                                  </div>
                                  {!selectedEmployeeId && <CheckCircle2 size={20} className="text-danger" strokeWidth={3} />}
                                </button>
                                {branchEmployees.length === 0 ? (
                                  <div className="booking-employee-empty p-4 text-center">
                                    <User size={32} className="opacity-20 mb-2" />
                                    <span className="d-block uppercase fw-bold small">No specialists available</span>
                                  </div>
                                ) : (
                                  branchEmployees.map(emp => (
                                    <button
                                      key={emp.id}
                                      className={`booking-employee-option ${selectedEmployeeId === emp.id.toString() ? 'selected' : ''}`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedEmployeeId(emp.id.toString());
                                        setIsEmployeeDropdownOpen(false);
                                      }}
                                    >
                                      <div className="booking-employee-option-avatar bg-dark text-white uppercase fw-black">
                                        {emp.name.charAt(0)}
                                      </div>
                                      <div className="booking-employee-option-info">
                                        <span className="booking-employee-option-name uppercase fw-black">{emp.name}</span>
                                        <span className="booking-employee-option-role uppercase small opacity-70">{emp.role}</span>
                                      </div>
                                      {selectedEmployeeId === emp.id.toString() && <CheckCircle2 size={20} className="text-danger" strokeWidth={3} />}
                                    </button>
                                  ))
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                        <div className="d-flex justify-content-between align-items-center pt-3 border-top border-dark border-opacity-10">
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <div className="text-dark small fw-black uppercase letter-spacing-1">TOTAL ESTIMATE</div>
                            <motion.div
                              className="h2 fw-black text-dark mb-0"
                              key={totalPrice}
                            >
                              ₹{totalPrice}
                            </motion.div>
                          </motion.div>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => goToStep(3)}
                            className="btn booking-btn-primary px-4 py-2 uppercase fw-black letter-spacing-1"
                          >
                            CHOOSE SLOT <ChevronRight size={22} className="ms-2" />
                          </motion.button>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {/* Step 3: Schedule */}
                {step === '3' && (
                  <motion.div
                    key="step3"
                    variants={pageVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <div className="d-flex justify-content-between align-items-center mb-5">
                      <div className="d-flex align-items-center gap-3">
                        <motion.button
                          whileHover={{ x: -3 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => goToStep(2)}
                          className="btn btn-link text-dark p-0"
                        >
                          <ChevronLeft size={32} />
                        </motion.button>
                        <h2 className="fw-black h5 mb-0 uppercase">CHOOSE SLOT</h2>
                      </div>
                    </div>

                    <div className="row g-4">
                      {/* Date Selection */}
                      <div className="col-12 mb-4">
                        <label className="booking-form-label mb-3">SELECT DATE</label>
                        <div className="booking-date-scroller">
                          {availableDates.map((date) => {
                            const d = parse(date, 'yyyy-MM-dd', new Date());
                            const isActive = selectedDate === date;
                            return (
                              <div
                                key={date}
                                onClick={() => { setSelectedDate(date); setSelectedTimeSlot(null); }}
                                className={`booking-date-item ${isActive ? 'active' : ''}`}
                              >
                                <span className={`small uppercase fw-black ${isActive ? 'text-white' : 'text-muted'}`}>{format(d, 'EEE')}</span>
                                <span className="h4 fw-black mb-0">{format(d, 'dd')}</span>
                                <span className={`small uppercase fw-bold ${isActive ? 'text-white' : 'text-muted'}`}>{format(d, 'MMM')}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Time Slots */}
                      <div className="col-12">
                        <label className="booking-form-label mb-3">SELECT SESSION TIME</label>
                        {isLoadingSlots ? (
                          <div className="text-center py-5">
                            <Loader2 size={40} className="animate-spin text-danger opacity-50" />
                            <p className="mt-3 uppercase fw-bold small">Scanning Availability...</p>
                          </div>
                        ) : (
                          <div className="booking-time-grid">
                            {availableSlots.map((slot) => {
                              const isActive = selectedTimeSlot === slot.time;
                              const isBooked = !slot.available;
                              return (
                                <div
                                  key={slot.time}
                                  onClick={() => !isBooked && setSelectedTimeSlot(slot.time)}
                                  className={`booking-time-slot ${isActive ? 'active' : ''} ${isBooked ? 'disabled-slot opacity-20' : 'cursor-pointer'}`}
                                >
                                  {slot.time}
                                  {isBooked && <div className="small x-small uppercase">Unavailable</div>}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {selectedTimeSlot && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="col-12 mt-5 pt-4 border-top border-dark border-opacity-10 d-flex justify-content-end"
                        >
                          <button
                            onClick={() => goToStep(4)}
                            className="btn booking-btn-primary px-5 py-3 uppercase fw-black letter-spacing-1"
                          >
                            CLIENT DETAILS <ChevronRight size={22} className="ms-2" />
                          </button>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* Step 4: Personal Details */}
                {step === '4' && (
                  <motion.div
                    key="step4"
                    variants={pageVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <div className="d-flex align-items-center gap-3 mb-5">
                      <motion.button
                        whileHover={{ x: -3 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => goToStep(3)}
                        className="btn btn-link text-dark p-0"
                      >
                        <ChevronLeft size={32} />
                      </motion.button>
                      <h2 className="fw-black h5 mb-0 uppercase">CLIENT INFORMATION</h2>
                    </div>

                    <div className="row g-5">
                      <div className="col-lg-7">
                        <div className="booking-request-container">
                          <div className="mb-4">
                            <label className="booking-form-label">FULL NAME</label>
                            <div className={`booking-input-group-premium ${errors.name ? 'border-danger' : ''}`}>
                              <div className="booking-input-icon"><User size={24} /></div>
                              <input
                                type="text"
                                value={formData.name}
                                onChange={handleNameChange}
                                className="form-control border-0 bg-transparent fw-black uppercase h-100 shadow-none"
                                placeholder="ENTER FULL NAME"
                              />
                            </div>
                            {errors.name && <div className="text-danger small mt-2 fw-bold uppercase">{errors.name}</div>}
                          </div>

                          <div className="mb-4">
                            <label className="booking-form-label">CONTACT NUMBER (10 DIGITS)</label>
                            <div className={`booking-input-group-premium ${errors.phone ? 'border-danger' : ''}`}>
                              <div className="booking-input-icon"><Phone size={24} /></div>
                              <input
                                type="tel"
                                value={formData.phone}
                                onChange={handlePhoneChange}
                                className="form-control border-0 bg-transparent fw-black h-100 shadow-none"
                                placeholder="98765 00000"
                              />
                            </div>
                            {errors.phone && <div className="text-danger small mt-2 fw-bold uppercase">{errors.phone}</div>}
                          </div>

                          <div className="alert alert-dark bg-dark text-white border-0 rounded-2 p-4 mt-5">
                            <div className="d-flex gap-3 align-items-center">
                              <ShieldCheck size={28} className="text-danger" />
                              <div>
                                <h6 className="fw-black mb-1 uppercase">DATA SECURITY</h6>
                                <p className="small mb-0 opacity-70">Your personal details are processed via clinical-grade encryption.</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="col-lg-5">
                        <div className="booking-summary-box-premium h-100">
                          <h4 className="fw-black h6 mb-4 uppercase letter-spacing-1">SESSION SUMMARY</h4>
                          <div className="d-grid gap-3">
                            <div className="d-flex justify-content-between align-items-center py-2 border-bottom border-dark border-opacity-10">
                              <span className="text-muted small fw-bold uppercase">STUDIO</span>
                              <span className="fw-black uppercase">{selectedBranch === 'Men' ? 'ELITE GROOMING' : 'PREMIUM STYLING'}</span>
                            </div>
                            <div className="d-flex justify-content-between align-items-center py-2 border-bottom border-dark border-opacity-10">
                              <span className="text-muted small fw-bold uppercase">DATE</span>
                              <span className="fw-black uppercase">{format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'dd MMM yyyy')}</span>
                            </div>
                            <div className="d-flex justify-content-between align-items-center py-2 border-bottom border-dark border-opacity-10">
                              <span className="text-muted small fw-bold uppercase">TIME</span>
                              <span className="fw-black uppercase">{selectedTimeSlot}</span>
                            </div>
                            <div className="py-2">
                              <span className="text-muted small fw-bold uppercase d-block mb-2">SERVICES</span>
                              <div className="d-flex flex-wrap gap-2">
                                {selectedServices.map(s => (
                                  <span key={s.id} className="badge bg-dark text-white px-3 py-2 uppercase fw-black small-tag">{s.name}</span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="col-12 text-end">
                        <button
                          disabled={!isFormValid()}
                          onClick={() => goToStep(5)}
                          className="btn booking-btn-primary px-5 py-3 uppercase fw-black letter-spacing-1"
                        >
                          FINAL PAYMENT <ChevronRight size={22} className="ms-2" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 5: Payment */}
                {step === '5' && (
                  <motion.div
                    key="step5"
                    variants={pageVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <div className="d-flex align-items-center gap-3 mb-5">
                      <motion.button
                        whileHover={{ x: -3 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => goToStep(4)}
                        className="btn btn-link text-dark p-0"
                      >
                        <ChevronLeft size={32} />
                      </motion.button>
                      <h2 className="fw-black h5 mb-0 uppercase">SECURE PAYMENT</h2>
                    </div>

                    <div className="row g-5">
                      <div className="col-lg-6">
                        <div className="booking-request-container text-center">
                          <h4 className="fw-black h5 mb-4 uppercase">SCAN TO DEPOSIT</h4>
                          <div className="bg-white p-4 d-inline-block border border-dark border-opacity-10 rounded-2 mb-4">
                            <QrCode size={240} strokeWidth={1} />
                          </div>
                          <p className="text-muted small fw-bold uppercase letter-spacing-1">SECURE UPI GATEWAY • INSTANT VERIFICATION</p>
                          <div className="d-flex justify-content-center gap-3 mt-4">
                            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo.png/640px-UPI-Logo.png" height="24" alt="UPI" className="opacity-50 grayscale" />
                            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Google_Pay_Logo.svg/1024px-Google_Pay_Logo.svg.png" height="24" alt="GPay" className="opacity-50 grayscale" />
                          </div>
                        </div>
                      </div>

                      <div className="col-lg-6">
                        <div className="booking-summary-box-premium h-100">
                          <h4 className="fw-black h6 mb-5 uppercase letter-spacing-2">BILLING OVERVIEW</h4>
                          <div className="d-grid gap-4">
                            <div className="d-flex justify-content-between align-items-center">
                              <span className="text-muted fw-bold uppercase">TOTAL SERVICE VALUE</span>
                              <span className="fw-black h5 mb-0">₹{totalPrice}</span>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                              <span className="text-muted fw-bold uppercase">ADVANCE DEPOSIT (50%)</span>
                              <span className="fw-black h5 mb-0">₹{advanceAmount}</span>
                            </div>
                            <div className="d-flex justify-content-between align-items-center pt-3 border-top border-dark border-opacity-10">
                              <span className="text-dark fw-black uppercase">REMAINING AT STUDIO</span>
                              <span className="fw-black h4 mb-0 text-danger">₹{totalPrice - advanceAmount}</span>
                            </div>

                            <div className="booking-advance-due-card mt-5">
                              <div>
                                <div className="small fw-black uppercase opacity-60">DUE NOW</div>
                                <div className="booking-advance-due-amount">₹{advanceAmount}</div>
                              </div>
                              <ShieldCheck size={48} className="text-danger opacity-20" />
                            </div>

                            <button
                              disabled={isSubmitting}
                              onClick={handleBookingSubmit}
                              className="btn booking-btn-primary w-100 py-4 mt-4 uppercase fw-black letter-spacing-2 h4"
                            >
                              {isSubmitting ? (
                                <>
                                  <Loader2 className="me-2 animate-spin" size={24} /> PROCESSING...
                                </>
                              ) : (
                                'CONFIRM & PAY'
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
