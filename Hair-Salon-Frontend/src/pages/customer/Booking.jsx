import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router';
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
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next';
import { AutoTranslate } from '../../components/common/AutoTranslate';

import { getAllServices } from '../../api/salonServiceApi';
import { getAllEmployees } from '../../api/employeeApi';
import { createAppointment, getAllAppointments, uploadPaymentProofApi, checkDiscountEligibilityApi } from '../../api/appointmentApi';
import { getAvailableSlots } from '../../api/scheduleApi';
import '../../styles/pages/customer/Booking.css';

// Employees are now fetched dynamically from the backend API

// Removed static generateTimeSlots


export const Booking = () => {
  const { t } = useTranslation();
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

  // New Payment Proof State
  const [paymentFile, setPaymentFile] = useState(null);
  const [paymentPreview, setPaymentPreview] = useState(null);
  const [createdAppointmentId, setCreatedAppointmentId] = useState(() => sessionStorage.getItem('booking_createdId') || null);
  const [isUploading, setIsUploading] = useState(false);
  const [isEligibleForDiscount, setIsEligibleForDiscount] = useState(() => sessionStorage.getItem('booking_isEligible') === 'true');
  const [isCheckingDiscount, setIsCheckingDiscount] = useState(false);

  // Sync state to sessionStorage
  useEffect(() => {
    if (selectedBranch) sessionStorage.setItem('booking_branch', selectedBranch);
    sessionStorage.setItem('booking_serviceIds', JSON.stringify(selectedServiceIds));
    sessionStorage.setItem('booking_employeeId', selectedEmployeeId);
    sessionStorage.setItem('booking_date', selectedDate);
    if (selectedTimeSlot) sessionStorage.setItem('booking_timeSlot', selectedTimeSlot);
    sessionStorage.setItem('booking_formData', JSON.stringify(formData));
    if (createdAppointmentId) sessionStorage.setItem('booking_createdId', createdAppointmentId);
    sessionStorage.setItem('booking_isEligible', isEligibleForDiscount.toString());
  }, [selectedBranch, selectedServiceIds, selectedEmployeeId, selectedDate, selectedTimeSlot, formData, createdAppointmentId, isEligibleForDiscount]);

  // Discount eligibility check
  useEffect(() => {
    if (step === '5' && formData.phone) {
      const checkDiscount = async () => {
        setIsCheckingDiscount(true);
        try {
          const res = await checkDiscountEligibilityApi(formData.phone);
          setIsEligibleForDiscount(res.eligible);
        } catch (err) {
          console.error("Discount check failed:", err);
          setIsEligibleForDiscount(false);
        } finally {
          setIsCheckingDiscount(false);
        }
      };
      checkDiscount();
    }
  }, [step, formData.phone]);

  // Validation Patterns
  const nameRegex = /^[a-zA-Z\s]*$/;
  const phoneRegex = /^[6-9]\d{9}$/;

  const handleNameChange = (e) => {
    const value = e.target.value;
    if (nameRegex.test(value)) {
      setFormData({ ...formData, name: value });
      setErrors({ ...errors, name: '' });
    } else {
      setErrors({ ...errors, name: t('booking.step4.errorName') });
    }
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData({ ...formData, phone: value });

    if (value.length > 0 && !/^[6-9]/.test(value)) {
      setErrors({ ...errors, phone: t('booking.step4.errorPhoneInvalid') });
    } else if (value.length > 0 && value.length < 10) {
      setErrors({ ...errors, phone: t('booking.step4.errorPhoneLength') });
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
      sessionStorage.removeItem('booking_createdId');
      sessionStorage.removeItem('booking_isEligible');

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

  // Filter employees by selected branch and services (Must support ALL selected services)
  const branchEmployees = employees.filter(emp => {
    const branchMatch = !selectedBranch || emp.branch === selectedBranch || emp.branch === 'Both';
    const servicesMatch = selectedServiceIds.every(serviceId =>
      emp.services && emp.services.some(s => s.id === serviceId)
    );
    return branchMatch && servicesMatch;
  });

  // Reset selected employee if they no longer match the criteria
  useEffect(() => {
    if (selectedEmployeeId) {
      const isValid = branchEmployees.some(emp => emp.id.toString() === selectedEmployeeId);
      if (!isValid) {
        setSelectedEmployeeId('');
      }
    }
  }, [selectedServiceIds, branchEmployees, selectedEmployeeId]);

  const availableServices = services.filter(s =>
    selectedBranch ? s.branch === selectedBranch || s.branch === 'Both' : true
  );

  const handleBookingSubmit = async () => {
    if (selectedBranch && selectedServiceIds.length > 0 && selectedDate && selectedTimeSlot && formData.name && formData.phone) {
      setIsSubmitting(true);
      setBookingError(null);
      try {
        const finalTotal = isEligibleForDiscount ? totalPrice * 0.8 : totalPrice;
        const finalAdvance = finalTotal / 2;

        const newApptRequest = {
          customerName: formData.name,
          phoneNumber: formData.phone,
          serviceIds: selectedServiceIds,
          branch: selectedBranch,
          appointmentDate: selectedDate,
          timeSlot: selectedTimeSlot,
          totalAmount: finalTotal,
          amountPaid: finalAdvance,
          employeeId: selectedEmployeeId ? parseInt(selectedEmployeeId) : null
        };
        const saved = await createAppointment(newApptRequest);
        setCreatedAppointmentId(saved.id);
        bookAppointment(saved);
        setSearchParams({ step: '6' }); // Go to payment proof step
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
            setBookingError(t('booking.errorValidation'));
          } else {
            setBookingError(t('booking.errorGeneral'));
          }
        } else {
          // Handle general business logic errors (message from backend)
          setBookingError(data?.message || t('booking.errorBooking'));
        }
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handlePaymentProofSubmit = async (e) => {
    e.preventDefault();
    if (!paymentFile) return;

    if (!createdAppointmentId) {
      setBookingError(t('booking.errorNoId'));
      return;
    }

    setIsUploading(true);
    try {
      await uploadPaymentProofApi(createdAppointmentId, paymentFile);
      setSearchParams({ step: 'success' }, { replace: true });
    } catch (err) {
      console.error('Payment proof upload failed:', err);
      setBookingError(t('booking.errorUpload'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPaymentFile(file);
      setPaymentPreview(URL.createObjectURL(file));
    }
  };

  const steps = [
    { num: 1, title: t('booking.steps.branch'), icon: MapPin },
    { num: 2, title: t('booking.steps.services'), icon: Scissors },
    { num: 3, title: t('booking.steps.schedule'), icon: CalendarIcon },
    { num: 4, title: t('booking.steps.details'), icon: User },
    { num: 5, title: t('booking.steps.payment'), icon: ShieldCheck },
    { num: 6, title: t('booking.steps.proof'), icon: CheckCircle2 },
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
        <div className="container-fluid px-0 py-5">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
            className="row justify-content-center mx-0"
          >
            <div className="col-lg-12">
              <div className="booking-success-card">
                <div className="booking-success-header">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="booking-success-icon"
                  >
                    <CheckCircle2 size={36} strokeWidth={2.5} />
                  </motion.div>
                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="h2 fw-black mb-2 uppercase"
                  >
                    {t('booking.success.title')}
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-muted mb-0 uppercase small fw-bold letter-spacing-1"
                  >
                    {t('booking.success.lead', { name: formData.name })}
                  </motion.p>
                </div>

                <div className="booking-success-info-grid">
                  <div className="row g-5">
                    {/* Left Column: Booking Info */}
                    <div className="col-md-7">
                      <div className="row">
                        <div className="col-6 success-detail-item">
                          <div className="success-detail-label">{t('booking.success.detailStudio')}</div>
                          <div className="success-detail-value">{selectedBranch === 'Men' ? t('home.menStudio') : t('home.womenStudio')}</div>
                        </div>
                        <div className="col-6 success-detail-item">
                          <div className="success-detail-label">{t('booking.success.detailSchedule')}</div>
                          <div className="success-detail-value">
                            {format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'dd')} {t(`common.monthsShort.${format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMM').toLowerCase()}`)} @ <span className="text-red">{selectedTimeSlot}</span>
                          </div>
                        </div>
                        <div className="col-12 success-detail-item">
                          <div className="success-detail-label">{t('booking.success.detailServices')}</div>
                          <div className="d-flex flex-wrap gap-2 mt-2">
                            {selectedServices.map(s => (
                              <span key={s.id} className="badge bg-dark text-white px-3 py-2 uppercase fw-black x-small letter-spacing-1">
                                <AutoTranslate text={s.name} i18nKey={`services.items.${s.name}`} />
                              </span>
                            ))}
                          </div>
                        </div>
                        {selectedEmployeeId && (
                          <div className="col-12 success-detail-item">
                            <div className="success-detail-label">{t('booking.success.detailSpecialist')}</div>
                            <div className="success-detail-value">
                              {(() => {
                                const emp = branchEmployees.find(e => e.id.toString() === selectedEmployeeId);
                                return emp ? (
                                  <AutoTranslate text={emp.name} i18nKey={`admin.employees.stylistNames.${emp.name.trim()}`} />
                                ) : t('common.anyAvailableMaster');
                              })()}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Column: Payment Info */}
                    <div className="col-md-5">
                      <div className="success-payment-card">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="success-detail-label mb-0">{t('booking.success.totalValue')}</span>
                          <span className={`fw-black ${isEligibleForDiscount ? 'text-decoration-line-through opacity-50 small' : ''}`}>₹{totalPrice}</span>
                        </div>

                        {isEligibleForDiscount && (
                          <>
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <span className="success-detail-label mb-0 text-success">{t('booking.step5.discountLabel')}</span>
                              <span className="fw-black text-success">-₹{totalPrice * 0.2}</span>
                            </div>
                            <div className="d-flex justify-content-between align-items-center mb-3 pt-2 border-top border-dark border-opacity-10">
                              <span className="success-detail-label mb-0 fw-black text-dark">{t('booking.step5.discountedTotal')}</span>
                              <span className="fw-black h5 mb-0">₹{totalPrice * 0.8}</span>
                            </div>
                          </>
                        )}

                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <span className="success-detail-label mb-0">{t('booking.success.advancePaid')}</span>
                          <span className="fw-black text-success">₹{isEligibleForDiscount ? (totalPrice * 0.8) / 2 : advanceAmount}</span>
                        </div>
                        
                        <div className="success-balance-row">
                          <span className="success-balance-label">{t('booking.success.dueAtStudio')}</span>
                          <span className="success-balance-amount">₹{isEligibleForDiscount ? (totalPrice * 0.8) / 2 : totalPrice - advanceAmount}</span>
                        </div>
                      </div>

                      <div className="mt-4">
                        <button onClick={() => navigate('/')} className="btn btn-premium btn-premium-primary w-100 py-3">
                          {t('booking.success.returnHome')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page-wrapper">
      <div className="container-fluid px-0 pt-5 pb-3">
        <div className="row justify-content-center mx-0">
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
                    <h1 className="h2 mb-2 booking-gradient-text uppercase fw-black">{t('booking.header.title')}</h1>
                    {/* <p className="text-secondary small font-weight-bold">TECHNICAL PRECISION • ELITE STYLING</p> */}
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
                        {t('booking.step1.title')}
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
                          <h3 className="fw-black h6 mb-1 uppercase">{branch === 'Men' ? t('home.menStudio') : t('home.womenStudio')}</h3>
                          <p className="text-muted small mb-2 font-weight-bold">
                            {branch === 'Men' ? t('booking.step1.menDesc') : t('booking.step1.womenDesc')}
                          </p>
                          <p className="text-dark small mb-0 d-flex align-items-center justify-content-center gap-2 font-weight-black">
                            <Clock size={16} className="text-danger" />
                            {branch === 'Men' ? t('booking.step1.menAdvance') : t('booking.step1.womenAdvance')}
                          </p>
                          <motion.div
                            className="mt-2 text-danger fw-black d-flex align-items-center justify-content-center gap-2 uppercase letter-spacing-1"
                          >
                            {t('booking.step1.selectStudio')} <ArrowRight size={18} />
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
                        <ChevronLeft size={32} />
                      </motion.button>
                      <h2 className="fw-black h5 mb-0 uppercase">{t('booking.step2.title')}</h2>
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
                                    <h4 className="fw-black h6 mb-1 uppercase">
                                      <AutoTranslate text={service.name} i18nKey={`services.items.${service.name}`} />
                                    </h4>
                                    <div className="text-muted small d-flex align-items-center gap-2 font-weight-bold">
                                      <Clock size={12} className="text-danger" /> {service.duration} {t('common.mins')}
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
                        <div className="mb-3 position-relative">
                          <label className="booking-form-label">
                            {t('booking.step2.requestMaster')}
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
                                    return emp ? (
                                      <>
                                        <AutoTranslate text={emp.name} i18nKey={`admin.employees.stylistNames.${emp.name.trim()}`} /> — <AutoTranslate text={emp.role} />
                                      </>
                                    ) : t('common.choosePreferred');
                                  })()
                                  : t('common.choosePreferred')}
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
                                    <span className="booking-employee-option-name uppercase fw-black">{t('common.anyAvailableMaster')}</span>
                                    <span className="booking-employee-option-role uppercase small opacity-70">{t('common.technicallyAssigned')}</span>
                                  </div>
                                  {!selectedEmployeeId && <CheckCircle2 size={20} className="text-danger" strokeWidth={3} />}
                                </button>
                                {branchEmployees.length === 0 ? (
                                  <div className="booking-employee-empty p-4 text-center">
                                    <User size={32} className="opacity-20 mb-2" />
                                    <span className="d-block uppercase fw-bold small">{t('common.noSpecialists')}</span>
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
                                      <div className="booking-employee-option-info">
                                        <span className="booking-employee-option-name uppercase fw-black">
                                          <AutoTranslate text={emp.name} i18nKey={`admin.employees.stylistNames.${emp.name.trim()}`} />
                                        </span>
                                        <span className="booking-employee-option-role uppercase small opacity-70">
                                          <AutoTranslate text={emp.role} />
                                        </span>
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
                            <div className="text-dark small fw-black uppercase letter-spacing-1">{t('booking.step2.totalEstimate')}</div>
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
                            {t('booking.step2.chooseSlot')} <ChevronRight size={22} className="ms-2" />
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
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="d-flex align-items-center gap-3">
                        <motion.button
                          whileHover={{ x: -3 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => goToStep(2)}
                          className="btn btn-link text-dark p-0"
                        >
                          <ChevronLeft size={32} />
                        </motion.button>
                        <h2 className="fw-black h5 mb-0 uppercase">{t('booking.step3.title')}</h2>
                      </div>
                    </div>

                    <div className="row g-4">
                      {/* Date Selection */}
                      <div className="col-12 mb-1">
                        <label className="booking-form-label mb-3">{t('booking.step3.selectDate')}</label>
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
                                <div className="d-flex align-items-center justify-content-center gap-1 w-100">
                                  <span className="fw-black mb-0" style={{ fontSize: '0.8rem' }}>{format(d, 'dd')}</span>
                                  <span className={`uppercase fw-black ${isActive ? 'text-white' : 'text-muted'}`} style={{ fontSize: '0.5rem' }}>{t(`common.days.${format(d, 'eeee').toLowerCase()}`).substring(0, 3)}</span>
                                  <span className={`uppercase fw-bold ${isActive ? 'text-white' : 'text-muted'}`} style={{ fontSize: '0.5rem' }}>{t(`common.monthsShort.${format(d, 'MMM').toLowerCase()}`)}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Time Slots */}
                      <div className="col-12">
                        <label className="booking-form-label mb-3">{t('booking.step3.selectSessionTime')}</label>
                        {isLoadingSlots ? (
                          <div className="text-center py-5">
                            <Loader2 size={40} className="animate-spin text-danger opacity-50" />
                            <p className="mt-3 uppercase fw-bold small">{t('booking.step3.scanning')}</p>
                          </div>
                        ) : availableSlots.length === 0 ? (
                          <div className="text-center py-5 bg-light rounded-4 border border-dashed border-2">
                            <Clock size={48} className="text-danger mb-3 opacity-20 mx-auto" />
                            <h4 className="fw-black h6 uppercase mb-1">{t('booking.step3.shopClosed')}</h4>
                            <p className="text-muted small mb-0 uppercase fw-bold">{t('booking.step3.noSlotsAvailable')}</p>
                          </div>
                        ) : (
                          <div className="booking-time-categories">
                            {[
                              {
                                label: t('booking.step3.morning'), filter: (t) => {
                                  const h = parseInt(t.split(':')[0]);
                                  const isPM = t.includes('PM') && h !== 12;
                                  const isAM = t.includes('AM') || (h === 12 && !t.includes('PM'));
                                  return isAM && h < 12;
                                }
                              },
                              {
                                label: t('booking.step3.afternoon'), filter: (t) => {
                                  const h = parseInt(t.split(':')[0]);
                                  const isPM = t.includes('PM');
                                  return (isPM && h === 12) || (isPM && h < 4);
                                }
                              },
                              {
                                label: t('booking.step3.evening'), filter: (t) => {
                                  const h = parseInt(t.split(':')[0]);
                                  const isPM = t.includes('PM');
                                  return isPM && h >= 4 && h < 12;
                                }
                              }
                            ].map(cat => {
                              const catSlots = availableSlots.filter(s => cat.filter(s.time));
                              if (catSlots.length === 0) return null;
                              return (
                                <div key={cat.label} className="mb-3 d-flex align-items-start gap-3">
                                  <div className="time-category-label flex-shrink-0 pt-2">{cat.label}</div>
                                  <div className="booking-time-grid flex-grow-1">
                                    {catSlots.map((slot) => {
                                      const isActive = selectedTimeSlot === slot.time;
                                      const isBooked = !slot.available;
                                      return (
                                        <div
                                          key={slot.time}
                                          onClick={() => {
                                            if (!isBooked) {
                                              setSelectedTimeSlot(slot.time);
                                              goToStep(4);
                                            }
                                          }}
                                          className={`booking-time-slot ${isActive ? 'active' : ''} ${isBooked ? 'disabled-slot opacity-20' : 'cursor-pointer'}`}
                                        >
                                          {slot.time}
                                          {isBooked && <div style={{ fontSize: '0.6rem', lineHeight: '1', marginTop: '2px' }} className="uppercase fw-bold">{t('booking.step3.booked')}</div>}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>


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
                    <div className="d-flex align-items-center gap-3 mb-4">
                      <motion.button
                        whileHover={{ x: -3 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => goToStep(3)}
                        className="btn btn-link text-dark p-0"
                      >
                        <ChevronLeft size={32} />
                      </motion.button>
                      <h2 className="fw-black h5 mb-0 uppercase">{t('booking.step4.title')}</h2>
                    </div>

                    <div className="row g-4">
                      <div className="col-12">
                        <div className="booking-request-container">
                          <div className="mb-3">
                            <label className="booking-form-label">{t('booking.step4.fullName')}</label>
                            <div className={`booking-input-group-premium ${errors.name ? 'border-danger' : ''}`}>
                              <div className="booking-input-icon"><User size={24} /></div>
                              <input
                                type="text"
                                value={formData.name}
                                onChange={handleNameChange}
                                className="form-control border-0 bg-transparent fw-black uppercase h-100 shadow-none"
                                placeholder={t('booking.step4.enterFullName')}
                              />
                            </div>
                            {errors.name && <div className="text-danger small mt-2 fw-bold uppercase">{errors.name}</div>}
                          </div>

                          <div className="mb-3">
                            <label className="booking-form-label">{t('booking.step4.contactNumber')}</label>
                            <div className={`booking-input-group-premium ${errors.phone ? 'border-danger' : ''}`}>
                              <div className="booking-input-icon"><Phone size={24} /></div>
                              <input
                                type="tel"
                                value={formData.phone}
                                onChange={handlePhoneChange}
                                className="form-control border-0 bg-transparent fw-black h-100 shadow-none"
                                placeholder="98220 24094"
                                />                            </div>
                            {errors.phone && <div className="text-danger small mt-2 fw-bold uppercase">{errors.phone}</div>}
                          </div>
                        </div>

                        <div className="mt-4 text-end">
                          <button
                            disabled={!isFormValid()}
                            onClick={() => goToStep(5)}
                            className="btn booking-btn-primary px-4 py-2 uppercase fw-black letter-spacing-1"
                          >
                            {t('booking.step4.finalPayment')} <ChevronRight size={22} className="ms-2" />
                          </button>
                        </div>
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
                    <div className="d-flex align-items-center gap-3 mb-4">
                      <motion.button
                        whileHover={{ x: -3 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => goToStep(4)}
                        className="btn btn-link text-dark p-0"
                      >
                        <ChevronLeft size={32} />
                      </motion.button>
                      <h2 className="fw-black h5 mb-0 uppercase">{t('booking.step5.title')}</h2>
                    </div>

                    <AnimatePresence>
                      {isEligibleForDiscount && (
                        <motion.div
                          initial={{ opacity: 0, y: -20, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          className="discount-banner-premium mb-4"
                        >
                          <div className="d-flex align-items-center gap-3">
                            <div className="discount-icon-badge">
                              <Sparkles size={24} className="text-white" />
                            </div>
                            <div>
                              <h4 className="h6 fw-black mb-1 uppercase text-white">{t('booking.step5.discountCongrats')}</h4>
                              <p className="x-small fw-bold mb-0 text-white text-opacity-80 uppercase letter-spacing-1">
                                {t('booking.step5.discountExclusive')}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="row g-4">
                      <div className="col-lg-6">
                        <div className="booking-summary-box-premium h-100">
                          <h4 className="fw-black h6 mb-4 uppercase letter-spacing-2">{t('booking.step5.billingOverview')}</h4>
                          <div className="d-grid gap-1">
                            <div className="row g-2 mb-1">
                              <div className="col-6">
                                <div className="p-2 bg-light rounded-1 h-100">
                                  <div className="text-muted" style={{ fontSize: '0.55rem', fontWeight: '800' }}>{t('booking.step5.studio')}</div>
                                  <div className="fw-black x-small uppercase text-truncate">{selectedBranch === 'Men' ? t('home.menStudio') : t('home.womenStudio')}</div>
                                </div>
                              </div>
                              <div className="col-6">
                                <div className="p-2 bg-light rounded-1 h-100">
                                  <div className="text-muted" style={{ fontSize: '0.55rem', fontWeight: '800' }}>{t('booking.step5.client')}</div>
                                  <div className="fw-black x-small uppercase text-truncate">{formData.name}</div>
                                </div>
                              </div>
                            </div>

                            <div className="d-flex justify-content-between align-items-center py-1 border-bottom border-dark border-opacity-5">
                              <span className="text-muted" style={{ fontSize: '0.6rem', fontWeight: '700' }}>{t('booking.step5.schedule')}</span>
                              <span className="fw-black x-small uppercase">{format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'dd')} {t(`common.monthsShort.${format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMM').toLowerCase()}`)} @ {selectedTimeSlot}</span>
                            </div>

                            <div className="py-1 border-bottom border-dark border-opacity-5">
                              <div className="d-flex justify-content-between align-items-center mb-1">
                                <span className="text-muted" style={{ fontSize: '0.6rem', fontWeight: '700' }}>{t('booking.step5.services')}</span>
                                <span className="fw-black x-small">{t('booking.step5.items', { count: selectedServices.length })}</span>
                              </div>
                              <div className="d-flex flex-wrap gap-1">
                                {selectedServices.map(s => (
                                  <span key={s.id} className="badge bg-dark text-white px-2 py-1 uppercase fw-black" style={{ fontSize: '0.55rem' }}>{t(`services.items.${s.name}`, s.name)}</span>
                                ))}
                              </div>
                            </div>

                            <div className="mt-2">
                              <div className="d-flex justify-content-between align-items-center py-1">
                                <span className="text-muted x-small fw-bold">{t('booking.step5.totalValue')}</span>
                                <span className={`fw-black x-small ${isEligibleForDiscount ? 'text-decoration-line-through opacity-50' : ''}`}>₹{totalPrice}</span>
                              </div>
                              
                              {isEligibleForDiscount && (
                                <>
                                  <div className="d-flex justify-content-between align-items-center py-1">
                                    <span className="text-success x-small fw-bold uppercase">{t('booking.step5.discountLabel')}</span>
                                    <span className="fw-black x-small text-success">-₹{totalPrice * 0.2}</span>
                                  </div>
                                  <div className="d-flex justify-content-between align-items-center py-1 mt-1 border-top border-dark border-opacity-5">
                                    <span className="text-dark x-small fw-black uppercase">{t('booking.step5.discountedTotal')}</span>
                                    <span className="fw-black x-small">₹{totalPrice * 0.8}</span>
                                  </div>
                                </>
                              )}

                              <div className="d-flex justify-content-between align-items-center py-1">
                                <span className="text-muted x-small fw-bold">{t('booking.step5.advancePaid')}</span>
                                <span className="fw-black x-small text-success">₹{isEligibleForDiscount ? (totalPrice * 0.8) / 2 : advanceAmount}</span>
                              </div>
                              <div className="d-flex justify-content-between align-items-center py-2 mt-1 border-top border-dark border-opacity-10">
                                <span className="text-dark fw-black x-small uppercase">{t('booking.step5.balanceAtStudio')}</span>
                                <span className="fw-black small text-danger">₹{isEligibleForDiscount ? (totalPrice * 0.8) / 2 : totalPrice - advanceAmount}</span>
                              </div>
                            </div>

                            <div className="booking-advance-due-card mt-2 p-2 d-flex justify-content-between align-items-center">
                              <div>
                                <div className="fw-black uppercase opacity-60" style={{ fontSize: '0.5rem' }}>{t('booking.step5.dueNow')}</div>
                                <div className="fw-black h5 mb-0">₹{isEligibleForDiscount ? (totalPrice * 0.8) / 2 : advanceAmount}</div>
                              </div>
                              <ShieldCheck size={24} className="text-danger opacity-30" />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="col-lg-6">
                        <div className="booking-request-container text-center mb-3">
                          <h4 className="fw-black h6 mb-3 uppercase">{t('booking.step5.scanDeposit')}</h4>
                          <div className="bg-white p-2 d-inline-block border border-dark border-opacity-10 rounded-2 mb-3">
                            <QrCode size={180} strokeWidth={1} />
                          </div>
                          <p className="text-muted small fw-bold uppercase letter-spacing-1">{t('booking.step5.secureGateway')}</p>
                          <div className="d-flex justify-content-center gap-3 mt-4">
                            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo.png/640px-UPI-Logo.png" height="24" alt="UPI" className="opacity-50 grayscale" />
                            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Google_Pay_Logo.svg/1024px-Google_Pay_Logo.svg.png" height="24" alt="GPay" className="opacity-50 grayscale" />
                          </div>
                        </div>

                        <button
                          disabled={isSubmitting || isCheckingDiscount}
                          onClick={handleBookingSubmit}
                          className="btn booking-btn-primary w-100 py-2 uppercase fw-black letter-spacing-2 h6"
                        >
                          {isSubmitting || isCheckingDiscount ? (
                            <>
                              <Loader2 className="me-2 animate-spin" size={24} /> {isCheckingDiscount ? 'Validating...' : t('booking.step5.processing')}
                            </>
                          ) : (
                            t('booking.step5.confirmPay')
                          )}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
                {/* Step 6: Payment Proof Upload */}
                {step === '6' && (
                  <motion.div
                    key="step6"
                    variants={pageVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="text-center"
                  >
                    <div className="d-flex align-items-center gap-3 mb-4 text-start">
                      <h2 className="fw-black h5 mb-0 uppercase">{t('booking.step6.title')}</h2>
                    </div>

                    <div className="booking-request-container py-5">
                      {!createdAppointmentId ? (
                        <div className="py-4">
                          <ShieldCheck size={48} className="text-danger opacity-20 mb-3 mx-auto" />
                          <h3 className="h6 fw-black uppercase mb-2">{t('booking.errorNoId')}</h3>
                          <button onClick={() => goToStep(5)} className="btn btn-sm btn-outline-dark mt-2 uppercase fw-bold">
                            {t('common.tryAgain')}
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="mb-4">
                            <div className="upload-payment-icon-wrapper mb-3">
                              <CheckCircle2 size={48} className="text-success" />
                            </div>
                            <h3 className="h5 fw-black uppercase mb-2">{t('booking.step6.bookingCreated')}</h3>
                            <p className="text-muted small fw-bold uppercase letter-spacing-1">
                              {t('booking.step6.uploadLead')}
                            </p>
                          </div>

                          <form onSubmit={handlePaymentProofSubmit}>
                            <div className="mb-4">
                              <label className="booking-payment-upload-label w-100">
                                <input 
                                  type="file" 
                                  accept="image/*" 
                                  onChange={handleFileChange} 
                                  className="d-none"
                                  required
                                />
                                {paymentPreview ? (
                                  <div className="payment-preview-container">
                                    <img src={paymentPreview} alt="Payment Proof" className="payment-preview-img" />
                                    <div className="payment-preview-overlay">
                                      <Sparkles size={24} />
                                      <span>{t('booking.step6.changeImage')}</span>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="payment-upload-placeholder">
                                    <QrCode size={48} className="opacity-20 mb-2" />
                                    <span className="fw-black uppercase small">{t('booking.step6.tapToUpload')}</span>
                                  </div>
                                )}
                              </label>
                            </div>

                            <button
                              type="submit"
                              disabled={!paymentFile || isUploading || !createdAppointmentId}
                              className="btn booking-btn-primary w-100 py-3 uppercase fw-black letter-spacing-2"
                            >
                              {isUploading ? (
                                <>
                                  <Loader2 className="me-2 animate-spin" size={20} /> {t('booking.step6.uploading')}
                                </>
                              ) : (
                                t('booking.step6.finalize')
                              )}
                            </button>
                          </form>
                        </>
                      )}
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
