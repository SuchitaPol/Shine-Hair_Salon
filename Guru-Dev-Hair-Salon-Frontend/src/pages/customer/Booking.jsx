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
  ChevronLeft,
  QrCode,
  Calendar as CalendarIcon,
  Phone,
  Sparkles,
  ArrowRight,
  MapPin,
  Star,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

import { getAllServices } from '../../api/salonServiceApi';
import { createAppointment, getAllAppointments } from '../../api/appointmentApi';
import '../../styles/pages/customer/Booking.css';

const EMPLOYEES = [
  { id: 1, name: "Alexander Pierce", title: "Senior Stylist", rating: 4.9, image: null },
  { id: 2, name: "Sarah Jenkins", title: "Color Specialist", rating: 4.8, image: null },
  { id: 3, name: "Michael Chang", title: "Master Barber", rating: 5.0, image: null }
];

const generateTimeSlots = (branch) => {
  const slots = [];
  if (branch === 'Men') {
    // Morning Session: 9 AM to 12 PM (last slot 11:30 AM)
    for (let h = 9; h < 12; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00 AM`);
      slots.push(`${h.toString().padStart(2, '0')}:30 AM`);
    }
    // Evening Session: 5 PM to 8 PM (last slot 7:30 PM)
    for (let h = 5; h < 8; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00 PM`);
      slots.push(`${h.toString().padStart(2, '0')}:30 PM`);
    }
  } else if (branch === 'Women') {
    // Afternoon Session: 1 PM to 4 PM (last slot 3:30 PM)
    for (let h = 1; h < 4; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00 PM`);
      slots.push(`${h.toString().padStart(2, '0')}:30 PM`);
    }
  }
  return slots;
};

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

export const Booking = () => {
  const { services, setServices, appointments, setAppointments, bookAppointment } = useSalonStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const stepRef = useRef(null);

  const step = parseInt(searchParams.get('step') || '1');

  const goToStep = (nextStep) => {
    setSearchParams({ step: nextStep.toString() });
  };

  // State initialization with persistence
  const [selectedBranch, setSelectedBranch] = useState(() => localStorage.getItem('booking_branch') || null);
  const [selectedServiceIds, setSelectedServiceIds] = useState(() => {
    const saved = localStorage.getItem('booking_serviceIds');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(() => localStorage.getItem('booking_employeeId') || '');
  const [selectedDate, setSelectedDate] = useState(() => localStorage.getItem('booking_date') || format(startOfToday(), 'yyyy-MM-dd'));
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(() => localStorage.getItem('booking_timeSlot') || null);
  const [formData, setFormData] = useState(() => {
    const saved = localStorage.getItem('booking_formData');
    return saved ? JSON.parse(saved) : { name: '', phone: '' };
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({ name: '', phone: '' });
  const [bookingError, setBookingError] = useState(null);
  const [isBooked, setIsBooked] = useState(false);
  const [monthDropdownOpen, setMonthDropdownOpen] = useState(false);
  const [hoveredService, setHoveredService] = useState(null);

  // Persistence Effects
  useEffect(() => {
    if (selectedBranch) localStorage.setItem('booking_branch', selectedBranch);
    localStorage.setItem('booking_serviceIds', JSON.stringify(selectedServiceIds));
    localStorage.setItem('booking_employeeId', selectedEmployeeId);
    localStorage.setItem('booking_date', selectedDate);
    if (selectedTimeSlot) localStorage.setItem('booking_timeSlot', selectedTimeSlot);
    localStorage.setItem('booking_formData', JSON.stringify(formData));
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
      setErrors({ ...errors, phone: 'Number must start with 6, 7, 8, or 9' });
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
    if (stepRef.current) {
      stepRef.current.classList.add('step-transition');
      setTimeout(() => stepRef.current?.classList.remove('step-transition'), 500);
    }
  }, [step]);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [srvData, apptData] = await Promise.all([
          getAllServices(),
          getAllAppointments()
        ]);
        setServices(srvData);
        setAppointments(apptData);
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [setServices, setAppointments]);

  useEffect(() => {
    if (isBooked) {
      // Clear persistence
      localStorage.removeItem('booking_branch');
      localStorage.removeItem('booking_serviceIds');
      localStorage.removeItem('booking_employeeId');
      localStorage.removeItem('booking_date');
      localStorage.removeItem('booking_timeSlot');
      localStorage.removeItem('booking_formData');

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

  const selectedServices = services.filter(s => selectedServiceIds.includes(s.id));
  
  const getAvailableDatesCount = () => {
    if (selectedBranch === 'Men') {
      const hasGroomService = selectedServices.some(s => s.name.toLowerCase().includes('groom'));
      return hasGroomService ? 90 : 7;
    }
    if (selectedBranch === 'Women') return 90;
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

  const availableServices = services.filter(s =>
    selectedBranch ? s.branch === selectedBranch || s.branch === 'Both' : true
  );

  const allSlots = selectedBranch ? generateTimeSlots(selectedBranch) : [];

  const getAvailableSlots = () => {
    return allSlots.map(slot => {
      const isBookedSlot = appointments.some(
        app => app.branch === selectedBranch && app.appointmentDate === selectedDate && app.timeSlot === slot && (app.status === 'CONFIRMED' || app.status === 'PENDING')
      );
      return { time: slot, available: !isBookedSlot };
    });
  };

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
        setIsBooked(true);
      } catch (err) {
        console.error('Booking failed:', err);
        setBookingError(err.response?.data?.message || 'Booking failed. Please try again or select a different date.');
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
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] } },
    exit: { opacity: 0, y: -30, transition: { duration: 0.3 } }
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
      <div className="booking-container">
        <FloatingParticles />
        <div className="container py-5">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
            className="row justify-content-center"
          >
            <div className="col-lg-7">
              <div className="booking-card success-card">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring" }}
                  className="success-icon-box"
                >
                  <CheckCircle2 size={48} strokeWidth={3} />
                </motion.div>
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="display-6 fw-bold mb-3"
                >
                  Booking Confirmed!
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-secondary fs-5 mb-5"
                >
                  Great news, <span className="text-dark fw-bold">{formData.name}</span>! Your appointment has been scheduled and is awaiting admin approval.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="summary-card text-start mb-5"
                >
                  <h4 className="fw-bold mb-4 d-flex align-items-center gap-2">
                    <Scissors size={20} className="text-saffron" /> Appointment Summary
                  </h4>
                  <div className="summary-item">
                    <span className="text-muted">Branch</span>
                    <span className="fw-bold">{selectedBranch}'s Salon</span>
                  </div>
                  <div className="summary-item">
                    <span className="text-muted">Date & Time</span>
                    <span className="fw-bold">{format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMMM do')} at {selectedTimeSlot}</span>
                  </div>
                  <div className="summary-item border-0">
                    <span className="text-muted">Services</span>
                    <div className="text-end">
                      {selectedServices.map(s => (
                        <div key={s.id} className="fw-bold">{s.name}</div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-top d-flex justify-content-between align-items-center">
                    <span className="h5 fw-bold mb-0">Paid Advance</span>
                    <span className="h4 fw-bold text-success mb-0">₹{advanceAmount}</span>
                  </div>
                </motion.div>

                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => window.location.reload()}
                  className="btn-premium px-5"
                >
                  Book Another Session
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-container">
      <FloatingParticles />
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-10">

            <motion.header
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="booking-header text-center mb-5"
            >
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="badge bg-saffron shadow-sm text-white mb-3 px-3 py-2 rounded-pill fw-bold border-0 animate-glow">
                  <Sparkles size={14} className="me-1" /> Professional Grooming
                </div>
                <h1 className="display-4 mb-3 gradient-text">Reserve Your Experience</h1>
                <p className="text-secondary fs-5">Personalized styling tailored just for you.</p>
              </motion.div>
            </motion.header>

            {/* Enhanced Progress Tracker */}
            <motion.div
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className="progress-track mb-5"
            >
              <div className="progress-line-inner">
                <motion.div
                  className="progress-track-fill"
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
                    className={`progress-step ${step >= s.num ? 'active' : ''} ${step > s.num ? 'completed' : ''}`}
                  >
                    <div className="step-circle">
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
                    <span className="step-label">{s.title}</span>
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
              className="booking-card p-4 p-md-5"
            >
              {bookingError && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="alert alert-danger mb-4 rounded-4 border-0 shadow-sm d-flex align-items-center gap-2"
                >
                  <ShieldCheck size={20} />
                  {bookingError}
                </motion.div>
              )}

              <AnimatePresence mode="wait">
                {/* Step 1: Branch Selection */}
                {step === 1 && (
                  <motion.div
                    key="step1"
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="row g-4"
                  >
                    <div className="col-12 mb-2">
                      <motion.h2 variants={itemVariants} className="fw-bold h3 mb-4">
                        Choose Your Destination
                      </motion.h2>
                    </div>
                    {['Men', 'Women'].map((branch, index) => (
                      <motion.div
                        key={branch}
                        variants={itemVariants}
                        whileHover={{ y: -8, transition: { type: "spring", stiffness: 300 } }}
                        whileTap={{ scale: 0.98 }}
                        className="col-md-6 branch-card"
                      >
                        <button
                          onClick={() => { setSelectedBranch(branch); goToStep(2); }}
                          className={`branch-button w-100 text-center ${selectedBranch === branch ? 'active' : ''}`}
                        >
                          <motion.div
                            className="branch-icon-box mx-auto"
                            style={{ backgroundColor: branch === 'Men' ? 'var(--salon-blue)' : 'var(--salon-saffron)' }}
                            whileHover={{ rotate: [0, -5, 5, 0], transition: { duration: 0.5 } }}
                          >
                            <User size={32} />
                          </motion.div>
                          <h3 className="fw-bold mb-2">{branch}'s Salon</h3>
                          <p className="text-muted small mb-0">
                            {branch === 'Men' ? 'Expert Barbering & Styling' : 'Premium Hair & Beauty Care'}
                          </p>
                          <motion.div
                            className="mt-4 text-saffron fw-bold d-flex align-items-center justify-content-center gap-2"
                            whileHover={{ x: 5 }}
                          >
                            Select <ArrowRight size={16} />
                          </motion.div>

                          {/* Animated border glow */}
                          {selectedBranch === branch && (
                            <motion.div
                              className="branch-glow"
                              layoutId="branchGlow"
                              transition={{ type: "spring", bounce: 0.2 }}
                            />
                          )}
                        </button>
                      </motion.div>
                    ))}
                  </motion.div>
                )}

                {/* Step 2: Service Selection */}
                {step === 2 && (
                  <motion.div
                    key="step2"
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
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
                      {availableServices.map((service, index) => {
                        const isSelected = selectedServiceIds.includes(service.id);
                        return (
                          <motion.div
                            key={service.id}
                            variants={itemVariants}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="col-md-6"
                            onHoverStart={() => setHoveredService(service.id)}
                            onHoverEnd={() => setHoveredService(null)}
                          >
                            <div
                              onClick={() => toggleService(service.id)}
                              className={`service-card h-100 ${isSelected ? 'selected' : ''}`}
                            >
                              <div className="d-flex justify-content-between align-items-start">
                                <div className="d-flex gap-3">
                                  <motion.div
                                    className="checkbox-custom"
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
                                  className="price-tag"
                                  animate={isSelected ? { scale: [1, 1.1, 1] } : {}}
                                >
                                  ₹{service.price}
                                </motion.div>
                              </div>

                              {/* Service card shine effect */}
                              {hoveredService === service.id && (
                                <motion.div
                                  className="card-shine"
                                  initial={{ left: "-100%" }}
                                  animate={{ left: "200%" }}
                                  transition={{ duration: 0.8, ease: "easeInOut" }}
                                />
                              )}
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
                        className="mt-5 p-4 rounded-4 bg-light border"
                      >
                        <div className="mb-4">
                          <label className="form-label small fw-bold text-muted text-uppercase d-flex align-items-center gap-2">
                            <Star size={14} className="text-saffron" /> Request a Stylist (Optional)
                          </label>
                          <div className="row g-3">
                            {EMPLOYEES.map((emp, idx) => (
                              <motion.div
                                key={emp.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                whileHover={{ y: -3 }}
                                className="col-md-4"
                              >
                                <button
                                  onClick={() => setSelectedEmployeeId(emp.id.toString())}
                                  className={`btn w-100 p-3 rounded-4 border text-start transition ${selectedEmployeeId === emp.id.toString() ? 'bg-dark text-white border-dark' : 'bg-white'}`}
                                >
                                  <div className="fw-bold small d-flex align-items-center justify-content-between">
                                    {emp.name}
                                    <span className="text-saffron small">
                                      ★ {emp.rating}
                                    </span>
                                  </div>
                                  <div className="x-small opacity-75">{emp.title}</div>
                                </button>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                        <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                          >
                            <div className="text-muted small fw-bold">TOTAL ESTIMATE</div>
                            <motion.div
                              className="h3 fw-bold text-saffron mb-0"
                              key={totalPrice}
                              initial={{ scale: 1.2 }}
                              animate={{ scale: 1 }}
                              transition={{ type: "spring" }}
                            >
                              ₹{totalPrice}
                            </motion.div>
                          </motion.div>
                          <motion.button
                            whileHover={{ scale: 1.05, x: 5 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => goToStep(3)}
                            className="btn-premium"
                          >
                            Next: Pick Time <ChevronRight size={20} />
                          </motion.button>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {/* Step 3: Schedule */}
                {step === 3 && (
                  <motion.div
                    key="step3"
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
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

                      <div className="d-flex align-items-center gap-2">
                        <span className="badge bg-light text-dark border fw-normal d-none d-md-inline-block">
                          {selectedBranch === 'Women' || selectedServices.some(s => s.name.toLowerCase().includes('groom')) 
                            ? 'Bookings open for 3 months' 
                            : 'Bookings open for 7 days'}
                        </span>
                        <div className="position-relative">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            className="btn btn-outline-dark rounded-pill px-3 py-1 dropdown-toggle small fw-bold"
                            type="button"
                            onClick={() => setMonthDropdownOpen(!monthDropdownOpen)}
                          >
                            {format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMMM')}
                          </motion.button>
                          <AnimatePresence>
                            {monthDropdownOpen && (
                              <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="dropdown-menu show position-absolute end-0 mt-2 shadow-sm border-0 rounded-4 p-2"
                                style={{ zIndex: 1000, minWidth: '150px' }}
                              >
                                <div className="dropdown-item active rounded-3 px-3 py-2 fw-bold" style={{ backgroundColor: 'var(--salon-saffron)', borderColor: 'var(--salon-saffron)', color: 'white' }}>
                                  {format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMMM')}
                                </div>
                                <div className="dropdown-item rounded-3 px-3 py-2 text-muted small">More months coming soon...</div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </div>

                    <motion.div
                      variants={itemVariants}
                      className="date-scroller mb-5"
                    >
                      {availableDates.map((date, index) => {
                        const d = parse(date, 'yyyy-MM-dd', new Date());
                        const isSelected = selectedDate === date;
                        return (
                          <motion.div
                            key={date}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.02 }}
                            whileHover={{ y: -5 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { setSelectedDate(date); setSelectedTimeSlot(null); }}
                            className={`date-item ${isSelected ? 'active' : ''}`}
                          >
                            <span className="small opacity-75">{format(d, 'EEE')}</span>
                            <span className="fw-bold h5 mb-0">{format(d, 'dd')}</span>
                            <span className="small opacity-75">{format(d, 'MMM')}</span>
                            {isSelected && (
                              <motion.div
                                className="date-indicator"
                                layoutId="dateIndicator"
                                transition={{ type: "spring", bounce: 0.2 }}
                              />
                            )}
                          </motion.div>
                        );
                      })}
                    </motion.div>

                    <div className="time-sessions d-grid gap-5">
                      {['Morning', 'Evening'].filter(s => {
                         if (selectedBranch === 'Women') return s === 'Evening'; // Simplified for Women (1-4 PM)
                         return true;
                      }).map((session) => (
                        <motion.div
                          key={session}
                          variants={itemVariants}
                          className="session"
                        >
                          <div className="row align-items-start">
                            <div className="col-md-3">
                              <h4 className="h6 fw-bold text-muted text-uppercase mb-3 d-flex align-items-center gap-2">
                                <motion.div
                                  animate={{ rotate: session === 'Morning' ? [0, 15, -15, 0] : 0 }}
                                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                                >
                                  <Clock size={16} />
                                </motion.div>
                                {selectedBranch === 'Women' ? 'Afternoon' : session} Session
                              </h4>
                            </div>
                            <div className="col-md-9">
                              <div className="time-grid">
                                {getAvailableSlots()
                                  .filter(s => {
                                    if (selectedBranch === 'Women') return s.time.includes('PM');
                                    return session === 'Morning' ? s.time.includes('AM') : s.time.includes('PM');
                                  })
                                  .map((slot, idx) => (
                                    <motion.button
                                      key={idx}
                                      initial={{ opacity: 0, scale: 0.8 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      transition={{ delay: idx * 0.02 }}
                                      whileHover={slot.available ? { scale: 1.05, y: -2 } : {}}
                                      whileTap={slot.available ? { scale: 0.95 } : {}}
                                      disabled={!slot.available}
                                      onClick={() => { setSelectedTimeSlot(slot.time); goToStep(4); }}
                                      className={`time-slot ${selectedTimeSlot === slot.time ? 'active' : ''} ${!slot.available ? 'disabled-slot' : ''}`}
                                    >
                                      {slot.time}
                                      {!slot.available && <span className="slot-booked-badge">Booked</span>}
                                    </motion.button>
                                  ))}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Step 4: Details */}
                {step === 4 && (
                  <motion.div
                    key="step4"
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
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
                        <label className="form-label small fw-bold text-muted text-uppercase mb-3">Full Name</label>
                        <motion.div
                          className={`input-group-premium ${errors.name ? 'border-danger shadow-none' : ''}`}
                          whileFocus={{ scale: 1.01 }}
                          animate={formData.name ? { borderColor: 'var(--salon-primary)' } : {}}
                        >
                          <motion.div
                            className="input-icon-wrapper"
                            animate={formData.name ? { color: 'var(--salon-saffron)' } : {}}
                          >
                            <User size={20} />
                          </motion.div>
                          <input
                            type="text"
                            className="input-custom"
                            placeholder="e.g. John Doe"
                            value={formData.name}
                            onChange={handleNameChange}
                          />
                        </motion.div>
                        <AnimatePresence>
                          {errors.name && (
                            <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="text-saffron x-small fw-bold mt-2 ps-2"
                            >
                              {errors.name}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>

                      <motion.div variants={itemVariants} className="col-12">
                        <label className="form-label small fw-bold text-muted text-uppercase mb-3">Phone Number</label>
                        <motion.div
                          className={`input-group-premium mb-2 ${errors.phone ? 'border-danger shadow-none' : ''}`}
                          whileFocus={{ scale: 1.01 }}
                          animate={formData.phone.length === 10 && !errors.phone ? { borderColor: 'var(--salon-primary)' } : {}}
                        >
                          <motion.div
                            className="input-icon-wrapper"
                            animate={formData.phone.length === 10 ? { color: 'var(--salon-saffron)' } : {}}
                          >
                            <Phone size={20} />
                          </motion.div>
                          <input
                            type="tel"
                            className="input-custom"
                            placeholder="e.g. 98765 43210"
                            value={formData.phone}
                            onChange={handlePhoneChange}
                          />
                        </motion.div>
                        <AnimatePresence>
                          {errors.phone && (
                            <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="text-saffron x-small fw-bold mt-1 ps-2"
                            >
                              {errors.phone}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>

                      <motion.div variants={itemVariants} className="col-12">
                        <motion.button
                          whileHover={isFormValid() ? { scale: 1.02, y: -2 } : {}}
                          whileTap={isFormValid() ? { scale: 0.98 } : {}}
                          disabled={!isFormValid()}
                          onClick={() => goToStep(5)}
                          className="btn-premium w-100 py-4 d-flex align-items-center justify-content-center gap-2"
                        >
                          Review & Pay <Sparkles size={20} />
                        </motion.button>
                      </motion.div>
                    </div>
                  </motion.div>
                )}

                {/* Step 5: Payment */}
                {step === 5 && (
                  <motion.div
                    key="step5"
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="text-center"
                  >
                    <div className="d-flex align-items-center gap-3 mb-5 text-start">
                      <motion.button
                        whileHover={{ x: -3 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => goToStep(4)}
                        className="btn btn-link text-dark p-0"
                      >
                        <ChevronLeft />
                      </motion.button>
                      <h2 className="fw-bold h3 mb-0">Final Step</h2>
                    </div>

                    <motion.div
                      variants={itemVariants}
                      className="summary-box-premium text-start mb-5"
                    >
                      <div className="d-flex justify-content-between align-items-center mb-4">
                        <h4 className="fw-bold h5 mb-0">Booking Review</h4>
                        <motion.div
                          className="info-badge"
                          initial={{ x: 20, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          transition={{ delay: 0.2 }}
                        >
                          <CheckCircle2 size={14} className="text-success" /> Verified Details
                        </motion.div>
                      </div>

                      <div className="summary-info-grid">
                        {[
                          { label: 'Client', value: formData.name, sub: formData.phone },
                          { label: 'Stylist', value: EMPLOYEES.find(e => e.id.toString() === selectedEmployeeId)?.name || 'Any Available' },
                          { label: 'Location', value: `${selectedBranch}'s Salon` },
                          { label: 'Schedule', value: `${format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMM do')} @ ${selectedTimeSlot}` }
                        ].map((item, idx) => (
                          <motion.div
                            key={item.label}
                            variants={itemVariants}
                            custom={idx}
                            className="info-item"
                          >
                            <span className="info-item-label">{item.label}</span>
                            <span className="info-item-value">{item.value}</span>
                            {item.sub && <span className="small text-muted">{item.sub}</span>}
                          </motion.div>
                        ))}
                      </div>

                      <span className="summary-section-label">Selected Services</span>
                      <div className="service-summary-list">
                        {selectedServices.map((s, idx) => (
                          <motion.div
                            key={s.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="service-summary-row"
                          >
                            <span className="text-secondary">{s.name}</span>
                            <motion.span
                              className="fw-bold"
                              whileHover={{ scale: 1.1 }}
                            >
                              ₹{s.price}
                            </motion.span>
                          </motion.div>
                        ))}
                      </div>

                      <motion.div
                        className="advance-due-card"
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <div>
                          <div className="small fw-bold text-muted text-uppercase mb-1">Advance to Pay</div>
                          <div className="small text-secondary">50% of ₹{totalPrice} total</div>
                        </div>
                        <motion.div
                          className="advance-due-amount"
                          initial={{ scale: 1 }}
                          animate={{ scale: [1, 1.05, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          ₹{advanceAmount}
                        </motion.div>
                      </motion.div>
                    </motion.div>

                    <motion.div
                      variants={itemVariants}
                      className="qr-container"
                      whileHover={{ scale: 1.05, rotate: [0, -1, 1, 0] }}
                      transition={{ type: "spring", stiffness: 200 }}
                    >
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3, type: "spring" }}
                      >
                        <QrCode size={180} strokeWidth={1.5} className="text-dark" />
                      </motion.div>
                      <p className="mt-3 small fw-bold text-uppercase text-muted">Scan with any UPI App</p>
                    </motion.div>

                    <div className="mt-4 pt-4 border-top">
                      <motion.button
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleBookingSubmit}
                        disabled={isSubmitting}
                        className="btn-premium w-100 py-4"
                      >
                        {isSubmitting ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            style={{ display: 'inline-block' }}
                          >
                            <Loader2 size={24} className="me-2" />
                          </motion.div>
                        ) : null}
                        {isSubmitting ? 'Processing...' : 'Complete Booking'}
                      </motion.button>
                      <p className="text-muted small mt-3">By clicking, you agree to our booking terms.</p>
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
