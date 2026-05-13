import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, User, Phone, Calendar, Clock, Scissors, CreditCard, ChevronRight, Loader2, Image as ImageIcon, History as HistoryIcon } from 'lucide-react';
import { AutoTranslate } from '../../components/common/AutoTranslate';
import { getAppointmentsByPhone } from '../../api/appointmentApi';
import { format, parse } from 'date-fns';
import { toast } from 'sonner';
import { useLocation } from 'react-router';
import { API_BASE_URL } from '../../api/axiosConfig';
import '../../styles/pages/admin/AdminCustomerHistory.css';

export const AdminCustomerHistory = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const [phoneNumber, setPhoneNumber] = useState(location.state?.phone || '');
  const [history, setHistory] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const performSearch = useCallback(async (phone) => {
    if (!phone || phone.length !== 10) {
      toast.error(t('admin.customerHistory.toast.invalidPhone'));
      return;
    }

    setIsLoading(true);
    setHasSearched(true);
    try {
      const data = await getAppointmentsByPhone(phone);
      setHistory(data);
      if (data.length === 0) {
        toast.info(t('admin.customerHistory.toast.noHistory'));
      }
    } catch (error) {
      console.error('Search failed:', error);
      toast.error(t('admin.customerHistory.toast.fetchFailed'));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (location.state?.phone) {
      setPhoneNumber(location.state.phone);
      performSearch(location.state.phone);
    }
  }, [location.state, performSearch]);

  const handleSearch = (e) => {
    e.preventDefault();
    performSearch(phoneNumber);
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Remove non-numeric
    if (value.length <= 10) {
      setPhoneNumber(value);
    }
  };

  const getStatusClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING': return 'status-pending';
      case 'CONFIRMED': return 'status-confirmed';
      case 'COMPLETED': return 'status-completed';
      case 'CANCELLED': 
      case 'REJECTED': return 'status-cancelled';
      case 'IN_PROGRESS': return 'status-inprogress';
      default: return 'status-default';
    }
  };

  return (
    <div className="admin-history-wrapper">
      <div className="admin-history-header mb-4">
        <h2 className="h4 fw-bold text-dark mb-1">{t('admin.customerHistory.title')}</h2>
        <p className="small text-muted mb-0">{t('admin.customerHistory.subtitle')}</p>
      </div>

      {/* Search Section */}
      <div className="mb-5">
        <form onSubmit={handleSearch} className="admin-history-search-container">
          <div className="search-icon-wrapper">
            <Phone size={22} />
          </div>
          <input
            type="tel"
            className="form-control"
            placeholder={t('admin.customerHistory.searchPlaceholder') || "Search by 10-digit phone number..."}
            value={phoneNumber}
            onChange={handlePhoneChange}
            maxLength={10}
          />
          <button 
            type="submit" 
            className="admin-history-search-btn"
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Search size={20} />
            )}
            <span className="d-none d-sm-inline">{t('admin.customerHistory.searchHistory')}</span>
          </button>
        </form>
      </div>

      {/* Results Section */}
      {isLoading ? (
        <div className="d-flex flex-column align-items-center justify-content-center py-5">
          <Loader2 size={48} className="animate-spin text-primary mb-3" />
          <p className="fw-bold text-muted">{t('admin.customerHistory.fetching')}</p>
        </div>
      ) : history && history.length > 0 ? (
        <div className="admin-history-results">
          {/* Customer Profile Summary */}
          <div className="admin-history-profile-card shadow-sm mb-4 p-4 rounded-4 border bg-white">
            <div className="d-flex align-items-center gap-4">
              <div className="admin-history-avatar bg-primary text-white rounded-circle d-flex align-items-center justify-content-center">
                <User size={32} />
              </div>
              <div>
                <h3 className="h5 fw-bold text-dark mb-1">
                  <AutoTranslate text={history[0].customerName} />
                </h3>
                <div className="d-flex gap-3">
                  <span className="small text-muted d-flex align-items-center gap-1">
                    <Phone size={14} /> {history[0].phoneNumber}
                  </span>
                  <span className="small text-muted d-flex align-items-center gap-1">
                    <HistoryIcon size={14} /> {t('admin.customerHistory.totalBookings')}: {history.length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline of Bookings */}
          <div className="admin-history-timeline">
            {history.map((booking, index) => (
              <div key={booking.id} className="admin-history-card mb-4 shadow-sm rounded-4 border bg-white overflow-hidden transition-all">
                <div className="row g-0">
                  {/* Date/Status Sidebar */}
                  <div className="col-md-3 bg-light border-end p-4 text-center d-flex flex-column justify-content-center align-items-center">
                    <div className="bg-white shadow-sm p-2 rounded-3 mb-3 w-100">
                      <p className="x-small text-muted uppercase fw-black letter-spacing-1 mb-1">
                        {t(`common.monthsShort.${format(parse(booking.appointmentDate, 'yyyy-MM-dd', new Date()), 'MMM').toLowerCase()}`)}
                      </p>
                      <p className="h3 fw-black text-dark mb-0">
                        {format(parse(booking.appointmentDate, 'yyyy-MM-dd', new Date()), 'dd')}
                      </p>
                      <p className="small text-muted mb-0">
                        {format(parse(booking.appointmentDate, 'yyyy-MM-dd', new Date()), 'yyyy')}
                      </p>
                    </div>
                    <span className={`admin-history-badge rounded-pill px-3 py-1 ${getStatusClass(booking.status)}`}>
                      {t(`myBookings.status.${booking.status.toLowerCase().replace(/_([a-z])/g, (m, p1) => p1.toUpperCase())}`) || booking.status}
                    </span>
                  </div>

                  {/* Booking Details Content */}
                  <div className="col-md-9 p-4">
                    <div className="d-flex justify-content-between align-items-start mb-4">
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <Clock size={16} className="text-muted" />
                          <span className="fw-bold text-dark">{booking.timeSlot}</span>
                          <span className="mx-2 text-muted opacity-25">|</span>
                          <span className="small text-muted">{t(`admin.services.${booking.branch.toLowerCase()}sSalon`, `${booking.branch}'s Salon`)}</span>
                        </div>
                        <div className="d-flex flex-wrap gap-2">
                          {booking.services?.map((s, idx) => (
                            <span key={idx} className="badge bg-white border text-secondary fw-normal px-2 py-1">
                              {t(`services.items.${s.name}`, s.name)}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="text-end">
                        <p className="x-small text-muted uppercase fw-bold mb-1">{t('myBookings.amount')}</p>
                        <p className="h5 fw-black text-success mb-0">₹{booking.amountPaid || 0}</p>
                        <p className="x-small text-muted mt-1">{t('booking.step5.totalValue')}: ₹{booking.totalAmount}</p>
                      </div>
                    </div>

                    <div className="row g-4 pt-3 border-top">
                      {/* Stylist Info */}
                      <div className="col-sm-6">
                        <div className="d-flex align-items-center gap-3">
                          <div className="bg-light p-2 rounded-3">
                            <Scissors size={18} className="text-primary" />
                          </div>
                          <div>
                            <p className="x-small text-muted uppercase fw-bold mb-0">{t('admin.customerHistory.assignedStylist')}</p>
                            <p className="small fw-bold text-dark mb-0">
                              {booking.employee?.name ? (
                                <AutoTranslate text={booking.employee.name} i18nKey={`admin.employees.stylistNames.${booking.employee.name.trim()}`} />
                              ) : t('admin.reports.notAssigned')}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Payment Image */}
                      <div className="col-sm-6 text-end">
                        {booking.paymentImageUrl ? (
                          <div className="d-inline-block text-start">
                            <button 
                              onClick={() => window.open(`${API_BASE_URL}${booking.paymentImageUrl}`, '_blank')}
                              className="btn btn-sm btn-outline-primary d-flex align-items-center gap-2 rounded-3"
                            >
                              <ImageIcon size={14} />
                              {t('admin.customerHistory.viewPayment')}
                            </button>
                          </div>
                        ) : (
                          <span className="x-small text-muted italic">{t('admin.customerHistory.noPaymentImage')}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : hasSearched && (
        <div className="text-center py-5 bg-white rounded-4 border shadow-sm">
          <div className="bg-light d-inline-block p-4 rounded-circle mb-3">
            <User size={48} className="text-muted opacity-25" />
          </div>
          <h4 className="fw-bold text-dark">{t('admin.customerHistory.noRecords')}</h4>
          <p className="text-muted">{t('admin.customerHistory.noRecordsDesc', { phone: phoneNumber })}</p>
          <button onClick={() => setHasSearched(false)} className="btn btn-link text-primary text-decoration-none fw-bold">
            {t('admin.customerHistory.tryDifferent')}
          </button>
        </div>
      )}

      {!hasSearched && (
        <div className="text-center py-5 border-2 border-dashed rounded-4">
          <p className="text-muted mb-0">{t('admin.customerHistory.searchPrompt')}</p>
        </div>
      )}
    </div>
  );
};
