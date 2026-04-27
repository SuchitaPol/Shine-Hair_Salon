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
                    className="h3 fw-bold mb-2"
                  >
                    Booking Confirmed!
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-muted mb-0"
                  >
                    Great news, <span className="fw-bold text-dark">{formData.name}</span>! Your appointment is awaiting admin approval.
                  </motion.p>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="booking-success-details p-4"
                >
                  <div className="booking-success-table-container border rounded-4 overflow-hidden mb-4">
                    <div className="booking-success-table-row border-bottom d-flex">
                      <div className="booking-table-label bg-light p-3 border-end fw-bold">Client Name</div>
                      <div className="booking-table-value p-3 flex-grow-1">{formData.name}</div>
                    </div>
                    <div className="booking-success-table-row border-bottom d-flex">
                      <div className="booking-table-label bg-light p-3 border-end fw-bold">Phone Number</div>
                      <div className="booking-table-value p-3 flex-grow-1">{formData.phone}</div>
                    </div>
                    <div className="booking-success-table-row border-bottom d-flex">
                      <div className="booking-table-label bg-light p-3 border-end fw-bold">Branch</div>
                      <div className="booking-table-value p-3 flex-grow-1">{selectedBranch}'s Salon</div>
                    </div>
                    <div className="booking-success-table-row border-bottom d-flex">
                      <div className="booking-table-label bg-light p-3 border-end fw-bold">Appointment</div>
                      <div className="booking-table-value p-3 flex-grow-1">
                        <span className="fw-bold">{format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMMM do, yyyy')}</span>
                        <span className="mx-2 text-muted">at</span>
                        <span className="fw-bold text-success">{selectedTimeSlot}</span>
                      </div>
                    </div>
                    <div className="booking-success-table-row border-bottom d-flex">
                      <div className="booking-table-label bg-light p-3 border-end fw-bold">Services</div>
                      <div className="booking-table-value p-3 flex-grow-1">
                        <div className="d-flex flex-wrap gap-2">
                          {selectedServices.map(s => (
                            <span key={s.id} className="badge bg-white border text-dark fw-normal">{s.name}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="booking-success-table-row d-flex bg-success bg-opacity-10">
                      <div className="booking-table-label p-3 border-end fw-bold">Advance Paid</div>
                      <div className="booking-table-value p-3 flex-grow-1 h4 mb-0 fw-black text-success">₹{advanceAmount}</div>
                    </div>
                  </div>

                  <div className="d-flex justify-content-center gap-3">
                    <button onClick={() => navigate('/')} className="btn booking-btn-primary px-5 py-3 rounded-pill shadow-sm">
                      Return to Dashboard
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
                    {/* <div className="booking-badge">
                      <Sparkles size={14} className="me-1" /> Professional Grooming
                    </div> */}
                    <h1 className="h2 mb-2 booking-gradient-text">Reserve Your Experience</h1>
                    <p className="text-secondary small">Personalized styling tailored just for you.</p>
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
                return (
                  <motion.div
                    key={s.num}
                    variants={itemVariants}
                    whileHover={step >= s.num ? { scale: 1.05 } : {}}
                    className={`booking-progress-step ${step >= s.num ? 'active' : ''} ${step > s.num ? 'completed' : ''}`}
                  >
                    <div className="booking-step-circle">
                      {step > s.num ? (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring" }}
                        >
                          <CheckCircle2 size={18} />
                        </motion.div>
                      ) : (
                        <StepIcon size={16} />
                      )}
                    </div>
                    <span className="booking-step-label">{s.title}</span>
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
                        <motion.h2 variants={itemVariants} className="fw-bold h4 mb-3">
                        Choose Your Destination
                      </motion.h2>
                    </div>
                    {['Men', 'Women'].map((branch) => (
                      <motion.div
                        key={branch}
                        variants={itemVariants}
                        whileHover={{ y: -8, transition: { type: "spring", stiffness: 300 } }}
                        whileTap={{ scale: 0.98 }}
                        className="col-md-6"
                      >
                        <button
                          onClick={() => { setSelectedBranch(branch); goToStep(2); }}
                          className={`booking-branch-button w-100 text-center ${selectedBranch === branch ? 'active' : ''}`}
                        >
                          <motion.div
                            className="booking-branch-icon-box mx-auto"
                            whileHover={{ rotate: [0, -5, 5, 0], transition: { duration: 0.5 } }}
                          >
                            <User size={32} />
                          </motion.div>
                          <h3 className="fw-bold h5 mb-1">{branch}'s Salon</h3>
                          <p className="text-muted small mb-3">
                            {branch === 'Men' ? 'Expert Barbering & Styling' : 'Premium Hair & Beauty Care'}
                          </p>
                          <p className="text-secondary small mb-0 d-flex align-items-center justify-content-center gap-2">
                            <Clock size={16} />
                            {branch === 'Men' ? '7-Day Advance (3 Months for Grooming)' : '3-Month Advance'}
                          </p>
                          <motion.div
                            className="mt-4 booking-accent-text fw-bold d-flex align-items-center justify-content-center gap-2"
                            whileHover={{ x: 5 }}
                          >
                            Select <ArrowRight size={16} />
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
                    <div className="d-flex align-items-center gap-3 mb-4">
                      <motion.button
                        whileHover={{ x: -3 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => goToStep(1)}
                        className="btn btn-link text-dark p-0"
                      >
                        <ChevronLeft />
                      </motion.button>
                      <h2 className="fw-bold h3 mb-0">Select Services</h2>
                    </div>

                    <div className="row g-3">
                      {availableServices.map((service) => {
                        const isSelected = selectedServiceIds.includes(service.id);
                        return (
                          <motion.div
                            key={service.id}
                            variants={itemVariants}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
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
                                    animate={isSelected ? { scale: [1, 1.2, 1] } : {}}
                                    transition={{ duration: 0.3 }}
                                  >
                                    {isSelected && (
                                      <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: "spring" }}
                                      >
                                        <CheckCircle2 size={16} className="text-white" />
                                      </motion.div>
                                    )}
                                  </motion.div>
                                  <div>
                                    <h4 className="fw-bold h6 mb-1">{service.name}</h4>
                                    <div className="text-muted small d-flex align-items-center gap-1">
                                      <Clock size={12} /> {service.duration} mins
                                    </div>
                                  </div>
                                </div>
                                <motion.div
                                  className="booking-price-tag"
                                  animate={isSelected ? { scale: [1, 1.1, 1] } : {}}
                                >
                                  ₹{service.price}
                                </motion.div>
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
                        transition={{ delay: 0.2 }}
                        className="mt-5 p-4 booking-request-container"
                      >
                        <div className="mb-4">
                          <label className="booking-form-label">
                            <User size={14} className="me-2" /> Request a Stylist (Optional)
                          </label>
                          <div
                            className={`booking-input-group-premium ${isEmployeeDropdownOpen ? 'active' : ''}`}
                            onClick={() => setIsEmployeeDropdownOpen(!isEmployeeDropdownOpen)}
                          >
                            <div className="booking-input-icon"><User size={22} /></div>
                            <div className="position-relative w-100 d-flex align-items-center justify-content-between">
                              <div className="fw-bold text-truncate pe-2">
                                {selectedEmployeeId
                                  ? (() => {
                                    const emp = branchEmployees.find(e => e.id.toString() === selectedEmployeeId);
                                    return emp ? `${emp.name} — ${emp.role}` : "Choose your preferred Stylist";
                                  })()
                                  : "Choose your preferred Stylist"}
                              </div>
                              <div className="text-muted">
                                <motion.div animate={{ rotate: isEmployeeDropdownOpen ? 180 : 0 }}>
                                  <ChevronDown size={18} />
                                </motion.div>
                              </div>
                            </div>
                          </div>

                          <AnimatePresence>
                            {isEmployeeDropdownOpen && (
                              <motion.div
                                initial={{ opacity: 0, y: -8, scaleY: 0.95 }}
                                animate={{ opacity: 1, y: 0, scaleY: 1 }}
                                exit={{ opacity: 0, y: -8, scaleY: 0.95 }}
                                transition={{ duration: 0.2, ease: 'easeOut' }}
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
                                  <div className="booking-employee-option-avatar">
                                    <Scissors size={16} />
                                  </div>
                                  <div className="booking-employee-option-info">
                                    <span className="booking-employee-option-name">Any Available Stylist</span>
                                    <span className="booking-employee-option-role">We'll assign the best fit</span>
                                  </div>
                                  {!selectedEmployeeId && <CheckCircle2 size={16} className="booking-employee-check" />}
                                </button>
                                {branchEmployees.length === 0 ? (
                                  <div className="booking-employee-empty">
                                    <User size={20} className="opacity-50 mb-1" />
                                    <span>No stylists available for this branch</span>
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
                                      <div className="booking-employee-option-avatar">
                                        {emp.name.charAt(0).toUpperCase()}
                                      </div>
                                      <div className="booking-employee-option-info">
                                        <span className="booking-employee-option-name">{emp.name}</span>
                                        <span className="booking-employee-option-role">{emp.role}{emp.skills ? ` · ${emp.skills}` : ''}</span>
                                      </div>
                                      {selectedEmployeeId === emp.id.toString() && <CheckCircle2 size={16} className="booking-employee-check" />}
                                    </button>
                                  ))
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                        <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <div className="text-muted small fw-bold">TOTAL ESTIMATE</div>
                            <motion.div
                              className="h3 fw-bold booking-accent-text mb-0"
                              key={totalPrice}
                              initial={{ scale: 1.2 }}
                              animate={{ scale: 1 }}
                              transition={{ type: "spring" }}
                            >
                              ₹{totalPrice}
                            </motion.div>
                          </motion.div>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => goToStep(3)}
                            className="btn booking-btn-primary px-5 py-3"
                          >
                            Next: Pick Time <ChevronRight size={18} />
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
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <div className="d-flex align-items-center gap-3">
                        <motion.button
                          whileHover={{ x: -3 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => goToStep(2)}
                          className="btn btn-link text-dark p-0"
                        >
                          <ChevronLeft />
                        </motion.button>
                        <h2 className="fw-bold h3 mb-0">Pick Your Time</h2>
                      </div>
                    </div>

                    <div className="row g-1">
                      {/* Full Width: Date Selection */}
                      <div className="col-12 mb-1">
                        <div className="booking-date-section p-3 border rounded-4 bg-light bg-opacity-10">
                          <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                            <CalendarIcon size={18} className="booking-accent-text" /> Select Date
                          </h5>
                          <motion.div variants={itemVariants} className="booking-date-scroller custom-scrollbar">
                            {availableDates.map((date, index) => {
                              const d = parse(date, 'yyyy-MM-dd', new Date());
                              const isSelected = selectedDate === date;
                              return (
                                <motion.div
                                  key={date}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: index * 0.01 }}
                                  whileHover={{ y: -5 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => { setSelectedDate(date); setSelectedTimeSlot(null); }}
                                  className={`booking-date-item ${isSelected ? 'active' : ''}`}
                                >
                                  <span className="fw-bold h6 mb-0 me-1">{format(d, 'dd')}</span>
                                  <span className="small opacity-75">{format(d, 'MMM')}, {format(d, 'EEE')}</span>
                                </motion.div>
                              );
                            })}
                          </motion.div>
                        </div>
                      </div>

                      {/* Full Width: Time Selection with Session Grouping */}
                      <div className="col-12">
                        <div className="booking-time-section p-3 border rounded-4">
                          <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                            <Clock size={18} className="booking-accent-text" /> Select Time
                          </h5>

                          {isLoadingSlots ? (
                            <div className="text-center p-5 text-muted">
                              <Loader2 size={32} className="animate-spin mb-2 mx-auto" />
                              <p>Loading available slots...</p>
                            </div>
                          ) : availableSlots.length === 0 ? (
                            <div className="text-center p-4 text-muted">
                              No slots available for this date.
                            </div>
                          ) : (
                            <div className="booking-time-sessions d-grid gap-4">
                              {Object.entries(
                                availableSlots.reduce((acc, slot) => {
                                  const shift = slot.shiftName || 'Other';
                                  if (!acc[shift]) acc[shift] = [];
                                  acc[shift].push(slot);
                                  return acc;
                                }, {})
                              ).map(([sessionName, slots]) => (
                                <div key={sessionName} className="booking-session row align-items-start mb-2">
                                  <div className="col-md-2 py-2">
                                    <h6 className="fw-bold text-muted text-uppercase mb-0 d-flex align-items-center gap-2 x-small">
                                      {sessionName}
                                    </h6>
                                  </div>
                                  <div className="col-md-10">
                                    <div className="booking-time-grid">
                                      {slots.map((slot, idx) => (
                                        <motion.button
                                          key={idx}
                                          disabled={!slot.available}
                                          onClick={() => { setSelectedTimeSlot(slot.time); goToStep(4); }}
                                          className={`booking-time-slot ${selectedTimeSlot === slot.time ? 'active' : ''} ${!slot.available ? 'disabled-slot' : ''}`}
                                          whileHover={slot.available ? { scale: 1.05 } : {}}
                                          whileTap={slot.available ? { scale: 0.95 } : {}}
                                        >
                                          {slot.time}
                                          {!slot.available && <span className="d-block x-small opacity-50">Booked</span>}
                                        </motion.button>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 4: Details */}
                {step === '4' && (
                  <motion.div
                    key="step4"
                    variants={pageVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <div className="d-flex align-items-center gap-3 mb-4">
                      <motion.button
                        whileHover={{ x: -3 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => goToStep(3)}
                        className="btn btn-link text-dark p-0"
                      >
                        <ChevronLeft />
                      </motion.button>
                      <h2 className="fw-bold h3 mb-0">Your Information</h2>
                    </div>

                    <div className="row g-4">
                      <motion.div variants={itemVariants} className="col-12">
                        <label className="booking-form-label">Full Name</label>
                        <div className={`booking-input-group-premium ${errors.name ? 'error' : ''}`}>
                          <div className="booking-input-icon"><User size={22} /></div>
                          <input
                            type="text"
                            className="booking-input-custom"
                            placeholder="e.g. John Doe"
                            value={formData.name}
                            onChange={handleNameChange}
                          />
                        </div>
                        {errors.name && <div className="booking-error-text x-small fw-bold mt-2">{errors.name}</div>}
                      </motion.div>

                      <motion.div variants={itemVariants} className="col-12">
                        <label className="booking-form-label">Phone Number</label>
                        <div className={`booking-input-group-premium ${errors.phone ? 'error' : ''}`}>
                          <div className="booking-input-icon"><Phone size={22} /></div>
                          <input
                            type="tel"
                            className="booking-input-custom"
                            placeholder="e.g. 98765 43210"
                            value={formData.phone}
                            onChange={handlePhoneChange}
                          />
                        </div>
                        {errors.phone && <div className="booking-error-text x-small fw-bold mt-1">{errors.phone}</div>}
                      </motion.div>

                      <motion.div variants={itemVariants} className="col-12 mt-5">
                        <motion.button
                          whileHover={isFormValid() ? { scale: 1.02 } : {}}
                          whileTap={isFormValid() ? { scale: 0.98 } : {}}
                          disabled={!isFormValid()}
                          onClick={() => goToStep(5)}
                          className="booking-btn-premium w-100"
                        >
                          Review & Pay <Sparkles size={20} className="ms-2" />
                        </motion.button>
                      </motion.div>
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
                    <div className="d-flex align-items-center gap-3 mb-4 text-start">
                      <motion.button
                        whileHover={{ x: -3 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => goToStep(4)}
                        className="btn btn-link text-dark p-0"
                      >
                        <ChevronLeft />
                      </motion.button>
                      <h2 className="fw-bold h3 mb-0">Final Review</h2>
                    </div>

                    <div className="row g-2">
                      {/* Left Column: Summary */}
                      <div className="col-lg-7">
                        <motion.div variants={itemVariants} className="booking-payment-summary">
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <h4 className="fw-bold h6 mb-0">Appointment Summary</h4>
                            <div className="booking-info-badge px-2 py-1 x-small"><CheckCircle2 size={12} /> Validated</div>
                          </div>

                          <div className="booking-payment-detail-grid">
                            <div className="booking-payment-detail-item">
                              <div className="booking-payment-detail-icon"><User size={16} /></div>
                              <div>
                                <div className="booking-payment-detail-label">Client</div>
                                <div className="booking-payment-detail-value">{formData.name}</div>
                                <div className="booking-payment-detail-sub">{formData.phone}</div>
                              </div>
                            </div>
                            <div className="booking-payment-detail-item">
                              <div className="booking-payment-detail-icon"><User size={16} /></div>
                              <div>
                                <div className="booking-payment-detail-label">Stylist</div>
                                <div className="booking-payment-detail-value">{employees.find(e => e.id.toString() === selectedEmployeeId)?.name || 'Any Available'}</div>
                              </div>
                            </div>
                            <div className="booking-payment-detail-item">
                              <div className="booking-payment-detail-icon"><MapPin size={16} /></div>
                              <div>
                                <div className="booking-payment-detail-label">Location</div>
                                <div className="booking-payment-detail-value">{selectedBranch}'s Salon</div>
                              </div>
                            </div>
                            <div className="booking-payment-detail-item">
                              <div className="booking-payment-detail-icon"><CalendarIcon size={16} /></div>
                              <div>
                                <div className="booking-payment-detail-label">Schedule</div>
                                <div className="booking-payment-detail-value">{format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMM do')} @ {selectedTimeSlot}</div>
                              </div>
                            </div>
                          </div>

                          <div className="booking-payment-services-label">Services</div>
                          <div className="booking-service-summary-list">
                            {selectedServices.map((s) => (
                              <div key={s.id} className="booking-service-summary-row">
                                <span>{s.name}</span>
                                <span className="fw-bold">₹{s.price}</span>
                              </div>
                            ))}
                          </div>

                          <div className="booking-advance-due-card">
                            <div>
                              <div className="small fw-bold text-uppercase mb-1">Advance Payable</div>
                              <div className="small opacity-75">50% security deposit</div>
                            </div>
                            <div className="booking-advance-due-amount">₹{advanceAmount}</div>
                          </div>
                        </motion.div>
                      </div>

                      {/* Right Column: QR + Pay Button */}
                      <div className="col-lg-5">
                        <motion.div variants={itemVariants} className="booking-payment-qr-card">
                          <div className="booking-payment-qr-inner">
                            <QrCode size={120} strokeWidth={1.5} className="text-dark" />
                          </div>
                          <p className="x-small fw-bold text-uppercase text-muted mb-0 mt-2">Scan to pay ₹{advanceAmount}</p>
                        </motion.div>

                        <motion.button
                          variants={itemVariants}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleBookingSubmit}
                          disabled={isSubmitting}
                          className="booking-btn-premium w-100 mt-2"
                        >
                          {isSubmitting ? <Loader2 size={20} className="animate-spin me-2" /> : null}
                          {isSubmitting ? 'Confirming...' : 'Complete Booking'}
                        </motion.button>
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
