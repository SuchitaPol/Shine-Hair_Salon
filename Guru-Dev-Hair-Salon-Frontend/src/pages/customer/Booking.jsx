import React, { useState } from 'react';
import { useSalonStore } from '../../store';
import { format, addDays, startOfToday, parse } from 'date-fns';
import { CheckCircle2, ChevronRight, Clock, MapPin, User, Scissors, Loader2, ChevronLeft, QrCode } from 'lucide-react';

import { getAllServices } from '../../api/salonServiceApi';
import { getAllEmployees } from '../../api/employeeApi';
import { createAppointment, getAllAppointments } from '../../api/appointmentApi';
import '../../styles/pages/customer/Booking.css';

// Hardcoded logic for prototype based on SRS
const generateTimeSlots = (branch) => {
// ... (keep generateTimeSlots)
  const slots = [];
  if (branch === 'Men') {
    // 9 AM to 12 PM (last slot 11:30 AM)
    for (let h = 9; h < 12; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00 AM`);
      slots.push(`${h.toString().padStart(2, '0')}:30 AM`);
    }
    // 5 PM to 8 PM (last slot 7:30 PM)
    for (let h = 5; h < 8; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00 PM`);
      slots.push(`${h.toString().padStart(2, '0')}:30 PM`);
    }
  } else if (branch === 'Women') {
    // 1 PM to 4 PM (last slot 3:30 PM)
    for (let h = 1; h < 4; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00 PM`);
      slots.push(`${h.toString().padStart(2, '0')}:30 PM`);
    }
  }
  return slots;
};

export const Booking = () => {
  const { services, setServices, employees, setEmployees, appointments, setAppointments, bookAppointment } = useSalonStore();
  
  const [step, setStep] = useState(1);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedServiceIds, setSelectedServiceIds] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(startOfToday(), 'yyyy-MM-dd'));
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
  });

  const [isBooked, setIsBooked] = useState(false);
  const [bookingError, setBookingError] = useState(null);

  // Fetch data on mount
  React.useEffect(() => {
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

  const toggleService = (id) => {
    setSelectedServiceIds(prev => 
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const selectedServices = services.filter(s => selectedServiceIds.includes(s.id));
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const advanceAmount = totalPrice / 2;
  
  const totalDurationMinutes = selectedServices.reduce((sum, s) => {
    const mins = parseInt(s.duration) || 0;
    return sum + mins;
  }, 0);

  const getAvailableDatesCount = () => {
    if (selectedBranch === 'Men') {
      const hasGroomService = selectedServices.some(s => s.name.toLowerCase().includes('groom'));
      return hasGroomService ? 90 : 7;
    }
    if (selectedBranch === 'Women') return 90; // 3 months
    return 14;
  };

  const availableDates = Array.from({ length: getAvailableDatesCount() }).map((_, i) => format(addDays(startOfToday(), i), 'yyyy-MM-dd'));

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

  const handleBookingSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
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

  if (isBooked) {
    return (
      <div className="container py-5">
        <div className="row justify-content-center py-5">
          <div className="col-lg-7 text-center">
            <div className="bg-white p-4 p-md-5 rounded-4 shadow-lg border">
              <div className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-4 booking-success-icon">
                <CheckCircle2 size={40} />
              </div>
              <h2 className="h2 fw-bold text-dark mb-3">Booking Request Sent!</h2>
              <p className="text-secondary fs-5 mb-2">Thank you, {formData.name}.</p>
              <p className="text-secondary small mb-5">Your request has been sent to the admin for approval. You will receive an SMS/notification regarding the confirmation shortly.</p>
              
              <div className="rounded-3 p-4 text-start mx-auto border booking-summary-box">
                <div className="pb-3 border-bottom mb-3">
                  <span className="text-muted small fw-bold text-uppercase d-block mb-2">Services</span>
                  {selectedServices.map(s => (
                    <div key={s.id} className="d-flex justify-content-between mb-1">
                      <span className="fw-bold text-dark">{s.name}</span>
                      <span className="text-muted">₹{s.price}</span>
                    </div>
                  ))}
                  <div className="d-flex justify-content-between mt-2 pt-2 border-top">
                    <span className="fw-bold text-dark">Total</span>
                    <span className="fw-bold text-warning">₹{totalPrice}</span>
                  </div>
                  <div className="d-flex justify-content-between mt-1">
                    <span className="fw-bold text-dark">Advance Paid</span>
                    <span className="fw-bold text-success">₹{advanceAmount}</span>
                  </div>
                </div>
                <div className="d-flex justify-content-between pb-3 border-bottom mb-3">
                  <span className="text-muted small fw-bold text-uppercase">Branch</span>
                  <span className="fw-bold text-dark">{selectedBranch}'s Salon</span>
                </div>
                <div className="d-flex justify-content-between pb-3 border-bottom mb-3">
                  <span className="text-muted small fw-bold text-uppercase">Date</span>
                  <span className="fw-bold text-dark">{format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMMM do, yyyy')}</span>
                </div>
                <div className="d-flex justify-content-between pb-3 border-bottom mb-3">
                  <span className="text-muted small fw-bold text-uppercase">Time</span>
                  <span className="fw-bold booking-summary-time">{selectedTimeSlot}</span>
                </div>
                {selectedEmployeeId && (
                  <div className="d-flex justify-content-between">
                    <span className="text-muted small fw-bold text-uppercase">Professional</span>
                    <span className="fw-bold text-dark">{employees.find(e => e.id.toString() === selectedEmployeeId?.toString())?.name}</span>
                  </div>
                )}
              </div>
              
              <button 
                onClick={() => window.location.reload()}
                className="btn btn-dark btn-lg mt-5 px-5 py-3 rounded-pill fw-bold border-0 shadow-sm"
              >
                Book Another Appointment
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const steps = [
    { num: 1, title: 'Branch' },
    { num: 2, title: 'Service' },
    { num: 3, title: 'Time' },
    { num: 4, title: 'Details' },
    { num: 5, title: 'Payment' },
  ];

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-9">
          <div className="text-center mb-5">
            <h1 className="display-5 fw-bold text-dark mb-3">Book an Appointment</h1>
            <p className="text-secondary">Select your preferences below to secure your slot.</p>
          </div>

          {/* Progress Tracker */}
          <div className="position-relative mb-5 pt-3">
            <div className="position-absolute top-50 start-0 translate-middle-y w-100 bg-light rounded-pill border progress-line-container">
              <div 
                className="h-100 rounded-pill transition progress-line-active" 
                style={{ width: `${((step - 1) / 4) * 100}%` }}
              ></div>
            </div>
            
            <div className="d-flex justify-content-between position-relative z-1">
              {steps.map((s) => (
                <div key={s.num} className="d-flex flex-column align-items-center gap-2 px-2" style={{ backgroundColor: 'transparent' }}>
                  <div 
                    className={`rounded-circle d-flex align-items-center justify-content-center fw-bold transition shadow-sm border progress-step-circle ${
                      step >= s.num ? 'active' : ''
                    }`}
                  >
                    {step > s.num ? <CheckCircle2 size={20} /> : s.num}
                  </div>
                  <span className={`small fw-bold text-uppercase tracking-wider ${step >= s.num ? 'text-dark' : 'text-muted'}`} style={{ fontSize: '10px' }}>
                    {s.title}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-4 shadow-lg border p-4 p-md-5 overflow-hidden position-relative mb-5">
            {bookingError && (
              <div className="alert alert-danger mb-4 fade-in" role="alert">
                {bookingError}
              </div>
            )}

            {/* Step 1: Branch Selection */}
            {step === 1 && (
              <div className="fade-in">
                <h2 className="h4 fw-bold text-dark mb-4 text-center">Select Salon Category</h2>
                <div className="row g-4 justify-content-center">
                  <div className="col-md-5">
                    <button
                      onClick={() => { setSelectedBranch('Men'); setStep(2); }}
                      className={`btn w-100 h-100 p-4 rounded-4 group-hover branch-select-card ${
                        selectedBranch === 'Men' ? 'active shadow-sm' : 'hover-light shadow-sm'
                      }`}
                    >
                      <div className="d-flex align-items-center justify-content-center rounded-3 bg-dark text-white mb-4 shadow-sm branch-icon-container mx-auto">
                        <User size={32} />
                      </div>
                      <h3 className="h4 fw-bold text-dark mb-2">Men's Salon</h3>
                      <p className="text-secondary small mb-4 d-flex align-items-center justify-content-center gap-2">
                        <Clock size={16} /> 7-Day Advance (3 Months for Grooming)
                      </p>
                      <div className="d-flex align-items-center justify-content-center fw-bold text-warning arrow-transition">
                        Select <ChevronRight size={18} className="ms-1 arrow" />
                      </div>
                    </button>
                  </div>
                  
                  <div className="col-md-5">
                    <button
                      onClick={() => { setSelectedBranch('Women'); setStep(2); }}
                      className={`btn w-100 h-100 p-4 rounded-4 group-hover branch-select-card ${
                        selectedBranch === 'Women' ? 'active shadow-sm' : 'hover-light shadow-sm'
                      }`}
                    >
                      <div className="d-flex align-items-center justify-content-center rounded-3 text-white mb-4 shadow-sm branch-icon-container branch-icon-women mx-auto">
                         <User size={32} />
                      </div>
                      <h3 className="h4 fw-bold text-dark mb-2">Women's Salon</h3>
                      <p className="text-secondary small mb-4 d-flex align-items-center justify-content-center gap-2">
                        <Clock size={16} /> 3-Month Advance
                      </p>
                      <div className="d-flex align-items-center justify-content-center fw-bold text-warning arrow-transition">
                        Select <ChevronRight size={18} className="ms-1 arrow" />
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Service Selection */}
            {step === 2 && (
              <div className="fade-in">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div className="d-flex align-items-center gap-3">
                    <button 
                      onClick={() => setStep(1)} 
                      className="btn btn-link text-muted d-flex align-items-center gap-2 p-0 border-0 shadow-none back-navigation-button"
                    >
                      <ChevronLeft size={20} />
                      <span className="fw-bold small text-uppercase tracking-wider">Back</span>
                    </button>
                    <h2 className="h4 fw-bold text-dark mb-0">Select Service</h2>
                  </div>
                </div>
                
                <div className="d-grid gap-3">
                  {availableServices.length === 0 ? (
                    <p className="text-muted fst-italic p-4 bg-light rounded-3 text-center mb-0">No services configured for this branch yet.</p>
                  ) : (
                    <>
                      {availableServices.map(service => {
                        const isSelected = selectedServiceIds.includes(service.id);
                        return (
                          <button
                            key={service.id}
                            onClick={() => toggleService(service.id)}
                            className={`btn w-100 text-start p-4 rounded-4 shadow-hover service-select-card ${
                              isSelected ? 'active border-warning' : ''
                            }`}
                          >
                            <div className="d-flex align-items-center justify-content-between">
                              <div className="d-flex align-items-center gap-3">
                                <div className={`flex-shrink-0 rounded-circle border d-flex align-items-center justify-content-center selection-check ${isSelected ? 'bg-warning border-warning text-white' : 'bg-white'}`} style={{width: '24px', height: '24px'}}>
                                  {isSelected && <CheckCircle2 size={16} />}
                                </div>
                                <div>
                                  <h3 className="h6 fw-bold text-dark mb-1">{service.name}</h3>
                                  <div className="d-flex align-items-center gap-2 text-muted small">
                                    <Clock size={14} /> {service.duration}
                                  </div>
                                </div>
                              </div>
                              <div className="h5 fw-bold text-warning mb-0 service-price-text">
                                ₹{service.price}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                      
                      {selectedServiceIds.length > 0 && (
                        <div className="mt-4 p-4 rounded-4 bg-light border-0 fade-in">
                          <div className="mb-4">
                            <label className="form-label small fw-bold text-muted text-uppercase mb-2">Choose Professional (Optional)</label>
                            <select 
                              className="form-select form-select-lg border-light shadow-none" 
                              value={selectedEmployeeId} 
                              onChange={(e) => setSelectedEmployeeId(e.target.value)}
                            >
                              <option value="">No preference</option>
                              {employees.filter(emp => emp.branch === 'Both' || emp.branch === selectedBranch).map(emp => (
                                <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>
                              ))}
                            </select>
                          </div>
                        
                          <div className="d-flex justify-content-between align-items-center mb-4 pt-3 border-top border-light">
                            <div>
                              <p className="small text-muted fw-bold text-uppercase mb-0">Total Selection</p>
                              <p className="h5 fw-bold text-dark mb-0">{selectedServiceIds.length} Services Selected</p>
                            </div>
                            <div className="text-end">
                              <p className="small text-muted fw-bold text-uppercase mb-0">Subtotal</p>
                              <p className="h4 fw-bold text-warning mb-0">₹{totalPrice}</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => setStep(3)}
                            className="btn btn-warning btn-lg w-100 py-3 rounded-pill fw-bold border-0 shadow text-white d-flex align-items-center justify-content-center gap-2"
                          >
                            Continue to Date & Time <ChevronRight size={20} />
                          </button>
                        </div>
                      )}
                    </>
                  )
                }
                </div>
              </div>
            )}

            {/* Step 3: Date & Time Selection */}
            {step === 3 && (
              <div className="fade-in">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div className="d-flex align-items-center gap-3">
                    <button 
                      onClick={() => setStep(2)} 
                      className="btn btn-link text-muted d-flex align-items-center gap-2 p-0 border-0 shadow-none back-navigation-button"
                    >
                      <ChevronLeft size={20} />
                      <span className="fw-bold small text-uppercase tracking-wider">Back</span>
                    </button>
                    <h2 className="h4 fw-bold text-dark mb-0">Choose Date & Time</h2>
                  </div>
                </div>

                <div className="mb-5">
                  <div className="d-flex justify-content-between align-items-end mb-3">
                    <label className="form-label small fw-bold text-muted text-uppercase mb-0">Select Date</label>
                    <span className="badge bg-light text-dark border fw-normal">
                      {selectedBranch === 'Women' || selectedServices.some(s => s.name.toLowerCase().includes('groom')) 
                        ? 'Bookings open for 3 months' 
                        : 'Bookings open for 7 days'}
                    </span>
                  </div>
                  <div className="d-flex gap-2 overflow-auto pb-3 custom-scrollbar">
                    {availableDates.map(date => {
                      const d = parse(date, 'yyyy-MM-dd', new Date());
                      const isSelected = selectedDate === date;
                      return (
                        <button
                          key={date}
                          onClick={() => { setSelectedDate(date); setSelectedTimeSlot(null); }}
                          className={`btn rounded-4 date-button ${
                            isSelected ? 'active shadow-sm' : ''
                          }`}
                        >
                          <span className={`small fw-medium mb-1 ${isSelected ? 'text-white-50' : 'text-muted'}`}>{format(d, 'EEE')}</span>
                          <span className="h4 fw-bold mb-0">{format(d, 'dd')}</span>
                          <span className={`small ${isSelected ? 'text-white-50' : 'text-muted'}`}>{format(d, 'MMM')}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="form-label small fw-bold text-muted text-uppercase mb-3">Available Time Slots</label>
                  <div className="row g-2">
                    {getAvailableSlots().map((slot, idx) => (
                      <div key={idx} className="col-4 col-sm-3 col-md-2">
                        <button
                          disabled={!slot.available}
                          onClick={() => { setSelectedTimeSlot(slot.time); setStep(4); }}
                          className={`btn w-100 py-3 small fw-bold rounded-3 shadow-hover time-slot-button ${
                            selectedTimeSlot === slot.time ? 'active' : ''
                          }`}
                        >
                          {slot.time}
                        </button>
                      </div>
                    ))}
                  </div>
                  {getAvailableSlots().length === 0 && (
                     <p className="text-muted fst-italic p-4 bg-light rounded-3 text-center mb-0 mt-3">No slots available for this branch on the selected date.</p>
                  )}
                </div>
              </div>
            )}

            {/* Step 4: Personal Details */}
            {step === 4 && (
              <div className="fade-in">
                 <div className="d-flex justify-content-between align-items-center mb-4">
                  <div className="d-flex align-items-center gap-3">
                    <button 
                      onClick={() => setStep(3)} 
                      className="btn btn-link text-muted d-flex align-items-center gap-2 p-0 border-0 shadow-none back-navigation-button"
                    >
                      <ChevronLeft size={20} />
                      <span className="fw-bold small text-uppercase tracking-wider">Back</span>
                    </button>
                    <h2 className="h4 fw-bold text-dark mb-0">Your Details</h2>
                  </div>
                </div>

                <form onSubmit={(e) => { e.preventDefault(); setStep(5); }} className="d-grid gap-4 mt-4">
                  <div>
                    <label className="form-label small fw-bold text-muted text-uppercase mb-2">Full Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="form-control form-control-lg border-light bg-light p-3 rounded-3 shadow-none"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-bold text-muted text-uppercase mb-2">Phone Number</label>
                    <input
                      type="tel"
                      required
                      pattern="[0-9]{10}"
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      className="form-control form-control-lg border-light bg-light p-3 rounded-3 shadow-none"
                      placeholder="10-digit mobile number"
                      title="Please enter a valid 10-digit phone number"
                    />
                  </div>
                  
                  <div className="pt-3">
                    <button
                      type="submit"
                      disabled={!formData.name || !formData.phone}
                      className="btn btn-warning btn-lg w-100 py-3 rounded-4 fw-bold border-0 shadow text-white d-flex align-items-center justify-content-center gap-2"
                    >
                      Proceed to Payment <ChevronRight size={24} />
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Step 5: Advance Payment & Summary */}
            {step === 5 && (
              <div className="fade-in">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div className="d-flex align-items-center gap-3">
                    <button 
                      onClick={() => setStep(4)} 
                      className="btn btn-link text-muted d-flex align-items-center gap-2 p-0 border-0 shadow-none back-navigation-button"
                    >
                      <ChevronLeft size={20} />
                      <span className="fw-bold small text-uppercase tracking-wider">Back</span>
                    </button>
                    <h2 className="h4 fw-bold text-dark mb-0">Review & Payment</h2>
                  </div>
                </div>

                {/* Professional summary added as requested */}
                <div className="rounded-4 p-4 mb-4 border booking-review-summary shadow-sm bg-light text-start">
                   <div className="border-bottom pb-3 mb-3">
                      <p className="small text-muted fw-bold text-uppercase mb-1">Booking Summary</p>
                      <p className="h6 fw-bold text-dark mb-1">
                        {selectedBranch}'s Salon Appointment
                      </p>
                      <p className="small mb-2 text-secondary">
                        <User size={14} className="me-1" /> {formData.name} ({formData.phone})
                      </p>
                      <p className="small mb-0 d-flex align-items-center gap-1 text-amber">
                        <CalendarIcon size={14} /> {format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMMM do, yyyy')} at {selectedTimeSlot}
                      </p>
                   </div>
                   <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <p className="small text-muted fw-bold text-uppercase mb-1">Services</p>
                        <p className="small text-dark mb-1 fw-medium">{selectedServices.map(s => s.name).join(', ')}</p>
                        {selectedEmployeeId && (
                          <p className="small text-secondary mb-0 mt-2">
                            <Scissors size={14} className="me-1" /> Professional: <span className="fw-medium text-dark">{employees.find(e => e.id.toString() === selectedEmployeeId?.toString())?.name}</span>
                          </p>
                        )}
                      </div>
                      <div className="text-end">
                        <p className="small text-muted fw-bold text-uppercase mb-1">Total</p>
                        <div className="h5 fw-bold text-dark mb-0">
                          ₹{totalPrice}
                        </div>
                      </div>
                   </div>
                </div>


                <div className="text-center mb-4 pt-2">
                  <div className="bg-white p-3 rounded-4 d-inline-block border mb-3 shadow-sm">
                    <QrCode size={120} strokeWidth={1} className="text-dark" />
                    <p className="mt-2 small text-muted fw-bold text-uppercase mb-0">Scan to Pay 50%</p>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-secondary mb-1">Advance Amount</p>
                    <h2 className="display-5 fw-bold text-success">₹{advanceAmount}</h2>
                  </div>
                </div>

                <button 
                  onClick={handleBookingSubmit}
                  disabled={isSubmitting}
                  className="btn btn-success btn-lg w-100 py-3 rounded-pill fw-bold border-0 shadow flex-row text-white d-flex align-items-center justify-content-center gap-2"
                >
                  {isSubmitting ? (
                    <>Processing... <Loader2 className="animate-spin" size={24} /></>
                  ) : (
                    <>Confirm Payment & Book <CheckCircle2 size={24} /></>
                  )}
                </button>
                <div className="text-center mt-3 border-top pt-3">
                  <p className="small text-muted mb-0">This is a temporary scanner. You can proceed without actual payment for now.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Extracted simple calendar icon
const CalendarIcon = ({size=14}) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
);
