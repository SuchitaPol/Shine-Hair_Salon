import React, { useEffect, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, Filter, Calendar, Search } from 'lucide-react';
import { useSalonStore } from '../../store';
import { AutoTranslate } from '../../components/common/AutoTranslate';
import '../../styles/pages/admin/AdminReports.css';
import { getAllAppointments } from '../../api/appointmentApi';
import { format, isWithinInterval, parseISO, startOfDay, endOfDay } from 'date-fns';
import { API_BASE_URL } from '../../api/axiosConfig';
import { Pagination } from '../../components/admin/Pagination';

export const AdminReports = () => {
  const { t } = useTranslation();
  const { appointments, setAppointments } = useSalonStore();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const appts = await getAllAppointments();
        setAppointments(appts);
      } catch (error) {
        console.error("Error fetching reports data:", error);
      }
    };
    fetchData();
  }, [setAppointments]);

  const filteredAppointments = useMemo(() => {
    let result = [...appointments];

    // Status Filter
    if (statusFilter !== 'ALL') {
      result = result.filter(a => a.status?.toUpperCase() === statusFilter);
    }

    // Date Range Filter
    if (dateFrom || dateTo) {
      result = result.filter(a => {
        const apptDate = parseISO(a.appointmentDate);
        const start = dateFrom ? startOfDay(parseISO(dateFrom)) : new Date(0);
        const end = dateTo ? endOfDay(parseISO(dateTo)) : new Date(8640000000000000);
        return isWithinInterval(apptDate, { start, end });
      });
    }

    // Search Filter (Customer Name or Phone)
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(a => 
        a.customerName?.toLowerCase().includes(lowerSearch) || 
        a.phoneNumber?.includes(searchTerm)
      );
    }

    // Sorting: Latest First (by Date and Time)
    return result.sort((a, b) => {
      const dateA = new Date(`${a.appointmentDate} ${a.timeSlot}`);
      const dateB = new Date(`${b.appointmentDate} ${b.timeSlot}`);
      return dateB - dateA;
    });
  }, [appointments, statusFilter, dateFrom, dateTo, searchTerm]);

  // Reset page to 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, dateFrom, dateTo, searchTerm]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredAppointments.length / itemsPerPage);
  const paginatedAppointments = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAppointments.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAppointments, currentPage]);

  const getStatusBadgeClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'COMPLETED': return 'bg-success-subtle text-success border-success-subtle';
      case 'PENDING': return 'bg-warning-subtle text-warning border-warning-subtle';
      case 'CONFIRMED': return 'bg-primary-subtle text-primary border-primary-subtle';
      case 'CANCELLED': 
      case 'REJECTED': return 'bg-danger-subtle text-danger border-danger-subtle';
      case 'IN_PROGRESS': return 'bg-info-subtle text-info border-info-subtle';
      case 'DELAYED': return 'bg-danger text-white';
      default: return 'bg-light text-dark';
    }
  };

  return (
    <div className="admin-reports-wrapper">
      <div className="mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">{t('admin.reports.title')}</h2>
          <p className="text-muted mb-0">{t('admin.reports.subtitle')}</p>
        </div>
      </div>

      {/* Filters Section */}
      <div className="report-filters mb-4">
        <div className="row g-3 w-100 align-items-center m-0">
          <div className="col-md-3">
            <div className="filter-group">
              <Filter size={18} className="text-muted" />
              <select 
                className="form-select" 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">{t('admin.reports.allStatuses')}</option>
                <option value="PENDING">{t('myBookings.status.pending')}</option>
                <option value="CONFIRMED">{t('myBookings.status.confirmed')}</option>
                <option value="IN_PROGRESS">{t('myBookings.status.inProgress')}</option>
                <option value="COMPLETED">{t('myBookings.status.completed')}</option>
                <option value="REJECTED">{t('myBookings.status.rejected')}</option>
                <option value="DELAYED">{t('myBookings.status.delayed')}</option>
              </select>
            </div>
          </div>
          <div className="col-md-5">
            <div className="filter-group">
              <Calendar size={18} className="text-muted" />
              <div className="d-flex align-items-center gap-2 flex-grow-1">
                <input 
                  type="date" 
                  className="form-control" 
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
                <span className="text-muted small fw-bold">{t('admin.reports.to')}</span>
                <input 
                  type="date" 
                  className="form-control" 
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="filter-group">
              <Search size={18} className="text-muted" />
              <input 
                type="text" 
                className="form-control" 
                placeholder={t('admin.reports.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="report-table-card">
        <div className="report-table-header d-flex justify-content-between align-items-center">
          <h3 className="chart-title mb-0">{t('admin.reports.apptRecords')}</h3>
          <span className="badge bg-light text-dark border px-3 py-2">
            {t('admin.reports.resultsCount', { count: filteredAppointments.length })}
          </span>
        </div>
        <div className="table-responsive">
          <table className="table report-table">
            <thead>
              <tr>
                <th>{t('admin.reports.customer')}</th>
                <th>{t('admin.reports.dateTime')}</th>
                <th>{t('admin.schedules.status')}</th>
                <th>{t('admin.employees.professional')}</th>
                <th>{t('admin.layout.services')}</th>
                <th className="text-end pe-5">{t('admin.reports.amount')}</th>
                <th>{t('admin.reports.servicePhoto')}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedAppointments.map((app) => (
                <tr key={app.id}>
                  <td>
                    <div>
                      <p className="fw-bold mb-0 text-dark">{app.customerName}</p>
                      <p className="text-muted mb-0 small">{app.phoneNumber}</p>
                    </div>
                  </td>
                  <td>
                    <div>
                      <p className="mb-0 fw-medium">{format(parseISO(app.appointmentDate), 'MMM dd, yyyy')}</p>
                      <p className="text-muted mb-0 small">{app.timeSlot}</p>
                    </div>
                  </td>
                  <td>
                    <span className={`badge border px-3 py-2 ${getStatusBadgeClass(app.status)}`}>
                      {t(`myBookings.status.${app.status.toLowerCase().replace(/_([a-z])/g, (m, p1) => p1.toUpperCase())}`) || app.status}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <div className="bg-light rounded-circle p-1" style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span className="small fw-bold">{app.employee?.name?.charAt(0) || 'N'}</span>
                      </div>
                      <span className="fw-medium">
                        {app.employee?.name ? (
                          <AutoTranslate text={app.employee.name} i18nKey={`admin.employees.stylistNames.${app.employee.name.trim()}`} />
                        ) : t('admin.reports.notAssigned')}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="d-flex flex-wrap gap-1">
                      {app.services?.map((s, idx) => (
                        <span key={idx} className="small badge bg-white border text-secondary fw-normal">
                          {t(`services.items.${s.name}`, s.name)}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <div className="text-end pe-4">
                      <p className="fw-black text-dark mb-0">₹{app.totalAmount}</p>
                      {app.amountPaid > 0 && (
                        <p className="small text-success mb-0 fw-bold">{t('admin.reports.paidAmount', { count: app.amountPaid })}</p>
                      )}
                    </div>
                  </td>
                  <td>
                    {app.servicePhoto ? (
                      <div 
                        className="service-photo-thumbnail cursor-pointer"
                        onClick={() => window.open(`${API_BASE_URL}${app.servicePhoto}`, '_blank')}
                      >
                        <img 
                          src={`${API_BASE_URL}${app.servicePhoto}`} 
                          alt="Service" 
                          style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #eee' }}
                        />
                      </div>
                    ) : (
                      <span className="small text-muted italic">{t('admin.reports.noPhoto')}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredAppointments.length === 0 && (
            <div className="text-center py-5">
              <div className="mb-3 opacity-25">
                <Search size={48} />
              </div>
              <p className="text-muted fw-medium">{t('admin.reports.noResults')}</p>
              <button 
                className="btn btn-link btn-sm text-decoration-none"
                onClick={() => {
                  setStatusFilter('ALL');
                  setDateFrom('');
                  setDateTo('');
                  setSearchTerm('');
                }}
              >
                {t('admin.reports.clearFilters')}
              </button>
            </div>
          )}
        </div>
        <Pagination 
          currentPage={currentPage} 
          totalPages={totalPages} 
          onPageChange={setCurrentPage} 
        />
      </div>
    </div>
  );
};