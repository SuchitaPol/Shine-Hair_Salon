import React, { useState } from 'react';
import { useSalonStore } from '../../store';
import { format, addDays, startOfToday, parse } from 'date-fns';
import { CheckCircle2, ChevronRight, Clock, MapPin, User, Scissors } from 'lucide-react';
import '../../../styles/pages/customer/Booking.css';

// Hardcoded logic for prototype based on SRS
const generateTimeSlots = (branch) => {
  const slots = [];
  if (branch === 'Men') {
    // 9 AM to 12 PM (every 30 mins)
    for (let h = 9; h < 12; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00 AM`);
      slots.push(`${h.toString().padStart(2, '0')}:30 AM`);
    }
    // 5 PM to 8 PM
    for (let h = 5; h < 8; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00 PM`);
      slots.push(`${h.toString().padStart(2, '0')}:30 PM`);
    }
  } else {
    // 1 PM to 4 PM
    for (let h = 1; h < 4; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00 PM`);
      slots.push(`${h.toString().padStart(2, '0')}:30 PM`);
    }
  }
  return slots;
};

export const Booking = () => {
  const { services, appointments, bookAppointment } = useSalonStore();
  
  const [step, setStep] = useState(1);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(format(startOfToday(), 'yyyy-MM-dd'));
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
  });

  const [isBooked, setIsBooked] = useState(false);

  // Generate next 14 days for date selection
  const availableDates = Array.from({ length: 14 }).map((_, i) => format(addDays(startOfToday(), i), 'yyyy-MM-dd'));

  // Filter services by branch
  const availableServices = services.filter(s => 
    selectedBranch ? s.branch === selectedBranch || s.branch === 'Both' : true
  );

  // Get time slots for selected branch and date, filtering out already booked ones
  const allSlots = selectedBranch ? generateTimeSlots(selectedBranch) : [];
  
  const getAvailableSlots = () => {
    return allSlots.map(slot => {
      const isBookedSlot = appointments.some(
        app => app.branch === selectedBranch && app.date === selectedDate && app.timeSlot === slot && (app.status === 'Confirmed' || app.status === 'Pending')
      );
      return { time: slot, available: !isBookedSlot };
    });
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    if (selectedBranch && selectedServiceId && selectedDate && selectedTimeSlot && formData.name && formData.phone) {
      const newAppt = {
        id: Math.random().toString(36).substring(2, 9),
        customerName: formData.name,
        phone: formData.phone,
        serviceId: selectedServiceId,
        branch: selectedBranch,
        date: selectedDate,
        timeSlot: selectedTimeSlot,
        status: 'Pending',
      };
      bookAppointment(newAppt);
      setIsBooked(true);
    }
  };

  const srv = services.find(s => s.id === selectedServiceId);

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
                <div className="d-flex justify-content-between pb-3 border-bottom mb-3">
                  <span className="text-muted small fw-bold text-uppercase">Service</span>
                  <span className="fw-bold text-dark">{srv?.name}</span>
                </div>
                <div className="d-flex justify-content-between pb-3 border-bottom mb-3">
                  <span className="text-muted small fw-bold text-uppercase">Branch</span>
                  <span className="fw-bold text-dark">{selectedBranch}'s Salon</span>
                </div>
                <div className="d-flex justify-content-between pb-3 border-bottom mb-3">
                  <span className="text-muted small fw-bold text-uppercase">Date</span>
                  <span className="fw-bold text-dark">{format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMMM do, yyyy')}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted small fw-bold text-uppercase">Time</span>
                  <span className="fw-bold booking-summary-time">{selectedTimeSlot}</span>
                </div>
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
                style={{ width: `${((step - 1) / 3) * 100}%` }}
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
            {/* Step 1: Branch Selection */}
            {step === 1 && (
              <div className="fade-in">
                <h2 className="h4 fw-bold text-dark mb-4">Select Salon Branch</h2>
                <div className="row g-4">
                  <div className="col-md-6">
                    <button
                      onClick={() => { setSelectedBranch('Men'); setStep(2); }}
                      className={`btn w-100 h-100 p-4 rounded-4 group-hover branch-select-card ${
                        selectedBranch === 'Men' ? 'active shadow-sm' : 'hover-light shadow-sm'
                      }`}
                    >
                      <div className="d-flex align-items-center justify-content-center rounded-3 bg-dark text-white mb-4 shadow-sm branch-icon-container">
                        <User size={32} />
                      </div>
                      <h3 className="h4 fw-bold text-dark mb-2">Men's Salon</h3>
                      <p className="text-secondary small mb-4 d-flex align-items-center gap-2">
                        <Clock size={16} /> 9am - 12pm, 5pm - 8pm
                      </p>
                      <div className="d-flex align-items-center fw-bold text-warning arrow-transition">
                        Select Branch <ChevronRight size={18} className="ms-1 arrow" />
                      </div>
                    </button>
                  </div>
                  
                  <div className="col-md-6">
                    <button
                      onClick={() => { setSelectedBranch('Women'); setStep(2); }}
                      className={`btn w-100 h-100 p-4 rounded-4 group-hover branch-select-card ${
                        selectedBranch === 'Women' ? 'active shadow-sm' : 'hover-light shadow-sm'
                      }`}
                    >
                      <div className="d-flex align-items-center justify-content-center rounded-3 text-white mb-4 shadow-sm branch-icon-container branch-icon-women">
                         <User size={32} />
                      </div>
                      <h3 className="h4 fw-bold text-dark mb-2">Women's Salon</h3>
                      <p className="text-secondary small mb-4 d-flex align-items-center gap-2">
                        <Clock size={16} /> 1pm - 4pm
                      </p>
                      <div className="d-flex align-items-center fw-bold text-warning arrow-transition">
                        Select Branch <ChevronRight size={18} className="ms-1 arrow" />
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
                  <h2 className="h4 fw-bold text-dark mb-0">Select Service</h2>
                  <button onClick={() => setStep(1)} className="btn btn-link text-muted small fw-bold text-decoration-none p-0">Change Branch</button>
                </div>
                
                <div className="d-grid gap-3">
                  {availableServices.length === 0 ? (
                    <p className="text-muted fst-italic p-4 bg-light rounded-3 text-center mb-0">No services configured for this branch yet.</p>
                  ) : (
                    availableServices.map(service => (
                      <button
                        key={service.id}
                        onClick={() => { setSelectedServiceId(service.id); setStep(3); }}
                        className={`btn w-100 text-start p-4 rounded-4 shadow-hover service-select-card ${
                          selectedServiceId === service.id ? 'active' : ''
                        }`}
                      >
                        <div className="d-flex align-items-center justify-content-between">
                          <div>
                            <h3 className="h6 fw-bold text-dark mb-1">{service.name}</h3>
                            <div className="d-flex align-items-center gap-2 text-muted small">
                              <Clock size={14} /> {service.duration}
                            </div>
                          </div>
                          <div className="h5 fw-bold text-warning mb-0 service-price-text">
                            ₹{service.price}
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Date & Time Selection */}
            {step === 3 && (
              <div className="fade-in">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="h4 fw-bold text-dark mb-0">Choose Date & Time</h2>
                  <button onClick={() => setStep(2)} className="btn btn-link text-muted small fw-bold text-decoration-none p-0">Change Service</button>
                </div>

                <div className="mb-5">
                  <label className="form-label small fw-bold text-muted text-uppercase mb-3">Select Date</label>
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
                  <h2 className="h4 fw-bold text-dark mb-0">Your Details</h2>
                  <button onClick={() => setStep(3)} className="btn btn-link text-muted small fw-bold text-decoration-none p-0">Change Time</button>
                </div>

                <div className="rounded-4 p-4 mb-5 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3 border booking-review-summary">
                   <div className="text-center text-sm-start">
                      <p className="small text-muted fw-bold text-uppercase mb-1">Booking Summary</p>
                      <p className="h6 fw-bold text-dark mb-1">
                        {services.find(s=>s.id === selectedServiceId)?.name} • {selectedBranch}'s Salon
                      </p>
                      <p className="small mb-0 d-flex align-items-center gap-1 justify-content-center justify-content-sm-start text-amber">
                        <CalendarIcon size={14} /> {format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMMM do, yyyy')} at {selectedTimeSlot}
                      </p>
                   </div>
                   <div className="h4 fw-bold px-4 py-2 rounded-3 shadow-sm border text-white review-summary-price">
                      ₹{services.find(s=>s.id === selectedServiceId)?.price}
                   </div>
                </div>

                <form onSubmit={handleBookingSubmit} className="d-grid gap-4">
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
                      className="btn btn-warning btn-lg w-100 py-3 rounded-4 fw-bold border-0 shadow text-white d-flex align-items-center justify-content-center gap-2 confirm-button"
                    >
                      Confirm Booking <CheckCircle2 size={24} />
                    </button>
                  </div>
                </form>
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
