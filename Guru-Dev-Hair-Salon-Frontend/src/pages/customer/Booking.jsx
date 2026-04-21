import React, { useState, useEffect } from 'react';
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
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

import { getAllServices } from '../../api/salonServiceApi';
import { createAppointment, getAllAppointments } from '../../api/appointmentApi';
import '../../styles/pages/customer/Booking.css';

const EMPLOYEES = [
  { id: 1, name: "Alexander Pierce", title: "Senior Stylist" },
  { id: 2, name: "Sarah Jenkins", title: "Color Specialist" },
  { id: 3, name: "Michael Chang", title: "Master Barber" }
];

const generateTimeSlots = (branch) => {
  const slots = [];
  if (branch === 'Men') {
    for (let h = 9; h < 12; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00 AM`);
      slots.push(`${h.toString().padStart(2, '0')}:30 AM`);
    }
    for (let h = 5; h < 8; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00 PM`);
      slots.push(`${h.toString().padStart(2, '0')}:30 PM`);
    }
  } else {
    for (let h = 1; h < 4; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00 PM`);
      slots.push(`${h.toString().padStart(2, '0')}:30 PM`);
    }
  }
  return slots;
};

export const Booking = () => {
  const { services, setServices, appointments, setAppointments, bookAppointment } = useSalonStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Derive step from URL, default to 1
  const step = parseInt(searchParams.get('step') || '1');
  
  const goToStep = (nextStep) => {
    setSearchParams({ step: nextStep.toString() });
  };

  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedServiceIds, setSelectedServiceIds] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(startOfToday(), 'yyyy-MM-dd'));
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [errors, setErrors] = useState({ name: '', phone: '' });
  const [isBooked, setIsBooked] = useState(false);
  const [monthDropdownOpen, setMonthDropdownOpen] = useState(false);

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

  // Auto-redirect to step 1 if no param exists
  useEffect(() => {
    if (!searchParams.get('step')) {
      goToStep(1);
    }
  }, []);

  // Scroll to top on step change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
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
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFC81E', '#E87F24', '#73A5CA']
      });
    }
  }, [isBooked]);

  const availableDates = Array.from({ length: 14 }).map((_, i) => format(addDays(startOfToday(), i), 'yyyy-MM-dd'));

  const toggleService = (id) => {
    setSelectedServiceIds(prev => 
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const selectedServices = services.filter(s => selectedServiceIds.includes(s.id));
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
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const steps = [
    { num: 1, title: 'Branch' },
    { num: 2, title: 'Services' },
    { num: 3, title: 'Schedule' },
    { num: 4, title: 'Details' },
    { num: 5, title: 'Payment' },
  ];

  const variants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  };

  if (isBooked) {
    return (
      <div className="booking-container py-5">
        <div className="container">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="row justify-content-center"
          >
            <div className="col-lg-7">
              <div className="booking-card success-card">
                <div className="success-icon-box">
                  <CheckCircle2 size={48} strokeWidth={3} />
                </div>
                <h2 className="display-6 fw-bold mb-3">Booking Confirmed!</h2>
                <p className="text-secondary fs-5 mb-5">
                  Great news, <span className="text-dark fw-bold">{formData.name}</span>! Your appointment has been scheduled and is awaiting admin approval.
                </p>
                
                <div className="summary-card text-start mb-5">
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
                </div>

                <button 
                  onClick={() => window.location.reload()}
                  className="btn-premium px-5"
                >
                  Book Another Session
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-container py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            
            <header className="booking-header text-center mb-5">
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="badge bg-saffron shadow-sm text-white mb-3 px-3 py-2 rounded-pill fw-bold border-0">
                  Professional Grooming
                </div>
                <h1 className="display-4 mb-3">Reserve Your Experience</h1>
                <p className="text-secondary fs-5">Personalized styling tailored just for you.</p>
              </motion.div>
            </header>

            {/* Premium Progress Tracker */}
            <div className="progress-track mb-5">
              <div className="progress-line-inner">
                <div 
                  className="progress-track-fill" 
                  style={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
                ></div>
              </div>
              {steps.map((s) => (
                <div key={s.num} className={`progress-step ${step >= s.num ? 'active' : ''} ${step > s.num ? 'completed' : ''}`}>
                  <div className="step-circle">
                    {step > s.num ? <CheckCircle2 size={18} /> : s.num}
                  </div>
                  <span className="step-label">{s.title}</span>
                </div>
              ))}
            </div>

            <div className="booking-card p-4 p-md-5">
              <AnimatePresence mode="wait">
                {/* Step 1: Branch Selection */}
                {step === 1 && (
                  <motion.div 
                    key="step1"
                    variants={variants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="row g-4"
                  >
                    <div className="col-12 mb-2">
                      <h2 className="fw-bold h3 mb-4">Choose Your Destination</h2>
                    </div>
                    <div className="col-md-6 branch-card">
                      <button
                        onClick={() => { setSelectedBranch('Men'); goToStep(2); }}
                        className={`branch-button w-100 text-center ${selectedBranch === 'Men' ? 'active' : ''}`}
                      >
                        <div className="branch-icon-box mx-auto" style={{ backgroundColor: 'var(--salon-blue)' }}>
                          <User size={32} />
                        </div>
                        <h3 className="fw-bold mb-2">Men's Salon</h3>
                        <p className="text-muted small mb-0">Expert Barbering & Styling</p>
                        <div className="mt-4 text-saffron fw-bold d-flex align-items-center justify-content-center gap-2">
                          Select <ArrowRight size={16} />
                        </div>
                      </button>
                    </div>
                    <div className="col-md-6 branch-card">
                      <button
                        onClick={() => { setSelectedBranch('Women'); goToStep(2); }}
                        className={`branch-button w-100 text-center ${selectedBranch === 'Women' ? 'active' : ''}`}
                      >
                        <div className="branch-icon-box mx-auto" style={{ backgroundColor: 'var(--salon-saffron)' }}>
                          <User size={32} />
                        </div>
                        <h3 className="fw-bold mb-2">Women's Salon</h3>
                        <p className="text-muted small mb-0">Premium Hair & Beauty Care</p>
                        <div className="mt-4 text-saffron fw-bold d-flex align-items-center justify-content-center gap-2">
                          Select <ArrowRight size={16} />
                        </div>
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Step 2: Service Selection */}
                {step === 2 && (
                  <motion.div 
                    key="step2"
                    variants={variants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <div className="d-flex align-items-center gap-3 mb-4">
                      <button onClick={() => goToStep(1)} className="btn btn-link text-dark p-0"><ChevronLeft /></button>
                      <h2 className="fw-bold h3 mb-0">Select Services</h2>
                    </div>
                    
                    <div className="row g-3">
                      {availableServices.map(service => {
                        const isSelected = selectedServiceIds.includes(service.id);
                        return (
                          <div key={service.id} className="col-md-6">
                            <div 
                              onClick={() => toggleService(service.id)}
                              className={`service-card h-100 ${isSelected ? 'selected' : ''}`}
                            >
                              <div className="d-flex justify-content-between align-items-start">
                                <div className="d-flex gap-3">
                                  <div className="checkbox-custom">
                                    {isSelected && <CheckCircle2 size={16} className="text-white" />}
                                  </div>
                                  <div>
                                    <h4 className="fw-bold h6 mb-1">{service.name}</h4>
                                    <div className="text-muted small d-flex align-items-center gap-1">
                                      <Clock size={12} /> {service.duration} mins
                                    </div>
                                  </div>
                                </div>
                                <div className="price-tag">₹{service.price}</div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {selectedServiceIds.length > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-5 p-4 rounded-4 bg-light border"
                      >
                        <div className="mb-4">
                        <label className="form-label small fw-bold text-muted text-uppercase">Request a Stylist (Optional)</label>
                          <div className="row g-3">
                            {EMPLOYEES.map(emp => (
                              <div key={emp.id} className="col-md-4">
                                <button 
                                  onClick={() => setSelectedEmployeeId(emp.id.toString())}
                                  className={`btn w-100 p-3 rounded-4 border text-start transition ${selectedEmployeeId === emp.id.toString() ? 'bg-dark text-white border-dark' : 'bg-white'}`}
                                >
                                  <div className="fw-bold small">{emp.name}</div>
                                  <div className="x-small opacity-75">{emp.title}</div>
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                          <div>
                            <div className="text-muted small fw-bold">TOTAL ESTIMATE</div>
                            <div className="h3 fw-bold text-saffron mb-0">₹{totalPrice}</div>
                          </div>
                          <button onClick={() => goToStep(3)} className="btn-premium">
                            Next: Pick Time <ChevronRight size={20} />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {/* Step 3: Schedule */}
                {step === 3 && (
                  <motion.div 
                    key="step3"
                    variants={variants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <div className="d-flex align-items-center gap-3">
                        <button onClick={() => goToStep(2)} className="btn btn-link text-dark p-0"><ChevronLeft /></button>
                        <h2 className="fw-bold h3 mb-0">Pick Your Time</h2>
                      </div>
                      
                      <div className="position-relative">
                        <button 
                          className="btn btn-outline-dark rounded-pill px-3 py-1 dropdown-toggle small fw-bold" 
                          type="button" 
                          onClick={() => setMonthDropdownOpen(!monthDropdownOpen)}
                        >
                          {format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMMM')}
                        </button>
                        {monthDropdownOpen && (
                          <div className="dropdown-menu show position-absolute end-0 mt-2 shadow-sm border-0 rounded-4 p-2" style={{ zIndex: 1000, minWidth: '150px' }}>
                            {/* In a real app, this would dynamically generate months */}
                            <div className="dropdown-item active rounded-3 px-3 py-2 fw-bold" style={{ backgroundColor: 'var(--salon-saffron)', borderColor: 'var(--salon-saffron)', color: 'white' }}>
                              {format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMMM')}
                            </div>
                            <div className="dropdown-item rounded-3 px-3 py-2 text-muted small">More months coming soon...</div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="date-scroller mb-5">
                      {availableDates.map(date => {
                        const d = parse(date, 'yyyy-MM-dd', new Date());
                        const isSelected = selectedDate === date;
                        return (
                          <div
                            key={date}
                            onClick={() => { setSelectedDate(date); setSelectedTimeSlot(null); }}
                            className={`date-item ${isSelected ? 'active' : ''}`}
                          >
                            <span className="small opacity-75">{format(d, 'EEE')}</span>
                            <span className="fw-bold h5 mb-0">{format(d, 'dd')}</span>
                            <span className="small opacity-75">{format(d, 'MMM')}</span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="time-sessions d-grid gap-5">
                      {/* Morning Session */}
                      <div className="session">
                        <div className="row align-items-start">
                          <div className="col-md-3">
                            <h4 className="h6 fw-bold text-muted text-uppercase mb-3 d-flex align-items-center gap-2">
                              <Clock size={16} /> Morning Session
                            </h4>
                          </div>
                          <div className="col-md-9">
                            <div className="time-grid">
                              {getAvailableSlots().filter(s => s.time.includes('AM')).map((slot, idx) => (
                                <button
                                  key={idx}
                                  disabled={!slot.available}
                                  onClick={() => { setSelectedTimeSlot(slot.time); goToStep(4); }}
                                  className={`time-slot ${selectedTimeSlot === slot.time ? 'active' : ''}`}
                                >
                                  {slot.time}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Evening Session */}
                      <div className="session">
                        <div className="row align-items-start">
                          <div className="col-md-3">
                            <h4 className="h6 fw-bold text-muted text-uppercase mb-3 d-flex align-items-center gap-2">
                              <Clock size={16} /> Evening Session
                            </h4>
                          </div>
                          <div className="col-md-9">
                            <div className="time-grid">
                              {getAvailableSlots().filter(s => s.time.includes('PM')).map((slot, idx) => (
                                <button
                                  key={idx}
                                  disabled={!slot.available}
                                  onClick={() => { setSelectedTimeSlot(slot.time); goToStep(4); }}
                                  className={`time-slot ${selectedTimeSlot === slot.time ? 'active' : ''}`}
                                >
                                  {slot.time}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 4: Details */}
                {step === 4 && (
                  <motion.div 
                    key="step4"
                    variants={variants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <div className="d-flex align-items-center gap-3 mb-4">
                      <button onClick={() => goToStep(3)} className="btn btn-link text-dark p-0"><ChevronLeft /></button>
                      <h2 className="fw-bold h3 mb-0">Your Information</h2>
                    </div>

                    <div className="row g-4">
                      <div className="col-12">
                        <label className="form-label small fw-bold text-muted text-uppercase mb-3">Full Name</label>
                        <div className={`input-group-premium ${errors.name ? 'border-danger shadow-none' : ''}`}>
                          <div className="input-icon-wrapper">
                            <User size={20} />
                          </div>
                          <input 
                            type="text" 
                            className="input-custom" 
                            placeholder="e.g. John Doe"
                            value={formData.name}
                            onChange={handleNameChange}
                          />
                        </div>
                        {errors.name && <div className="text-saffron x-small fw-bold mt-2 ps-2">{errors.name}</div>}
                      </div>
                      <div className="col-12">
                        <label className="form-label small fw-bold text-muted text-uppercase mb-3">Phone Number</label>
                        <div className={`input-group-premium mb-2 ${errors.phone ? 'border-danger shadow-none' : ''}`}>
                          <div className="input-icon-wrapper">
                            <Phone size={20} />
                          </div>
                          <input 
                            type="tel" 
                            className="input-custom" 
                            placeholder="e.g. 98765 43210"
                            value={formData.phone}
                            onChange={handlePhoneChange}
                          />
                        </div>
                        {errors.phone && <div className="text-saffron x-small fw-bold mt-1 ps-2">{errors.phone}</div>}
                      </div>
                      <div className="col-12">
                        <button 
                          disabled={!isFormValid()}
                          onClick={() => goToStep(5)}
                          className="btn-premium w-100 py-4 d-flex align-items-center justify-content-center gap-2"
                        >
                          Review & Pay <Sparkles size={20} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 5: Payment */}
                {step === 5 && (
                  <motion.div 
                    key="step5"
                    variants={variants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="text-center"
                  >
                    <div className="d-flex align-items-center gap-3 mb-5 text-start">
                      <button onClick={() => goToStep(4)} className="btn btn-link text-dark p-0"><ChevronLeft /></button>
                      <h2 className="fw-bold h3 mb-0">Final Step</h2>
                    </div>

                    <div className="summary-box-premium text-start mb-5">
                      <div className="d-flex justify-content-between align-items-center mb-4">
                        <h4 className="fw-bold h5 mb-0">Booking Review</h4>
                        <div className="info-badge">
                          <CheckCircle2 size={14} className="text-success" /> Verified Details
                        </div>
                      </div>

                      <div className="summary-info-grid">
                        <div className="info-item">
                          <span className="info-item-label">Client</span>
                          <span className="info-item-value">{formData.name}</span>
                          <span className="small text-muted">{formData.phone}</span>
                        </div>
                        <div className="info-item">
                          <span className="info-item-label">Stylist</span>
                          <span className="info-item-value">
                            {EMPLOYEES.find(e => e.id.toString() === selectedEmployeeId)?.name || 'Any Available'}
                          </span>
                        </div>
                        <div className="info-item">
                          <span className="info-item-label">Location</span>
                          <span className="info-item-value">{selectedBranch}'s Salon</span>
                        </div>
                        <div className="info-item">
                          <span className="info-item-label">Schedule</span>
                          <span className="info-item-value">
                            {format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMM do')} @ {selectedTimeSlot}
                          </span>
                        </div>
                      </div>

                      <span className="summary-section-label">Selected Services</span>
                      <div className="service-summary-list">
                        {selectedServices.map(s => (
                          <div key={s.id} className="service-summary-row">
                            <span className="text-secondary">{s.name}</span>
                            <span className="fw-bold">₹{s.price}</span>
                          </div>
                        ))}
                      </div>

                      <div className="advance-due-card">
                        <div>
                          <div className="small fw-bold text-muted text-uppercase mb-1">Advance to Pay</div>
                          <div className="small text-secondary">50% of ₹{totalPrice} total</div>
                        </div>
                        <div className="advance-due-amount">₹{advanceAmount}</div>
                      </div>
                    </div>

                    <div className="qr-container">
                      <QrCode size={180} strokeWidth={1.5} className="text-dark" />
                      <p className="mt-3 small fw-bold text-uppercase text-muted">Scan with any UPI App</p>
                    </div>

                    <div className="mt-4 pt-4 border-top">
                      <button 
                        onClick={handleBookingSubmit}
                        disabled={isSubmitting}
                        className="btn-premium w-100 py-4"
                      >
                        {isSubmitting ? <><Loader2 size={24} className="spinner-border spinner-border-sm me-2" /> Processing...</> : 'Complete Booking'}
                      </button>
                      <p className="text-muted small mt-3">By clicking, you agree to our booking terms.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
