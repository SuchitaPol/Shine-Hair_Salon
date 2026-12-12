import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Calendar,
  ChevronRight,
  Clock3,
  FileText,
  Filter,
  Search,
  Table,
  Trophy,
  Users,
  X,
  Download
} from 'lucide-react';
import { format, isWithinInterval, parseISO, startOfDay, endOfDay, startOfQuarter, endOfQuarter } from 'date-fns';
import { useSalonStore } from '../../store';
import { AutoTranslate } from '../../components/common/AutoTranslate';
import { getAllAppointments } from '../../api/appointmentApi';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { useNavigate } from 'react-router';
import { API_BASE_URL } from '../../api/axiosConfig';
import { Pagination } from '../../components/admin/Pagination';
import '../../styles/pages/admin/AdminReports.css';

export const AdminReports = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const exportBlue = [41, 128, 185];
  const exportBlueLight = [240, 248, 255];
  const { appointments, setAppointments } = useSalonStore();
  
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [reportView, setReportView] = useState('APPOINTMENTS');
  const [selectedServicePhoto, setSelectedServicePhoto] = useState(null);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const appts = await getAllAppointments();
        setAppointments(appts);
      } catch (error) {
        console.error('Error fetching reports data:', error);
      }
    };
    fetchData();
  }, [setAppointments]);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, dateFrom, dateTo, searchTerm, reportView]);

  const handleReportViewChange = (view) => {
    setReportView(view);
    if (view === 'PRIORITY') {
      const now = new Date();
      setDateFrom(format(startOfQuarter(now), 'yyyy-MM-dd'));
      setDateTo(format(endOfQuarter(now), 'yyyy-MM-dd'));
      setStatusFilter('ALL');
      setSearchTerm('');
    } else {
      clearFilters();
    }
  };

  const formatCurrency = (amount) => {
    return `\u20B9${Number(amount || 0).toLocaleString('en-IN')}`;
  };

  const filteredAppointments = useMemo(() => {
    let result = [...appointments];

    if (statusFilter !== 'ALL') {
      result = result.filter((appointment) => appointment.status?.toUpperCase() === statusFilter);
    }

    if (dateFrom || dateTo) {
      result = result.filter((appointment) => {
        try {
          const appointmentDate = parseISO(appointment.appointmentDate);
          const start = dateFrom ? startOfDay(parseISO(dateFrom)) : new Date(0);
          const end = dateTo ? endOfDay(parseISO(dateTo)) : endOfDay(new Date(8640000000000000));
          return isWithinInterval(appointmentDate, { start, end });
        } catch {
          return true;
        }
      });
    }

    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(
        (appointment) =>
          appointment.customerName?.toLowerCase().includes(lowerSearch) ||
          appointment.phoneNumber?.includes(searchTerm)
      );
    }

    return result.sort((a, b) => {
      const aDate = new Date(`${a.appointmentDate} ${a.timeSlot}`);
      const bDate = new Date(`${b.appointmentDate} ${b.timeSlot}`);
      return bDate - aDate;
    });
  }, [appointments, statusFilter, dateFrom, dateTo, searchTerm]);

  const customerStats = useMemo(() => {
    const customerMap = {};
    filteredAppointments.forEach((app) => {
      const phone = app.phoneNumber;
      if (!customerMap[phone]) {
        customerMap[phone] = {
          name: app.customerName,
          phone: phone,
          firstVisit: app.appointmentDate,
          totalVisits: 0,
          totalSpent: 0,
          lastVisit: app.appointmentDate,
          appointments: []
        };
      }
      customerMap[phone].totalVisits += 1;
      customerMap[phone].totalSpent += (Number(app.totalAmount) || 0);
      customerMap[phone].appointments.push(app);
      if (new Date(app.appointmentDate) < new Date(customerMap[phone].firstVisit)) {
        customerMap[phone].firstVisit = app.appointmentDate;
      }
      if (new Date(app.appointmentDate) > new Date(customerMap[phone].lastVisit)) {
        customerMap[phone].lastVisit = app.appointmentDate;
      }
    });
    return Object.values(customerMap).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [filteredAppointments]);

  const priorityCustomerStats = useMemo(() => {
    const customerMap = {};
    filteredAppointments.forEach((app) => {
      const phone = app.phoneNumber;
      if (!customerMap[phone]) {
        customerMap[phone] = {
          name: app.customerName,
          phone: phone,
          visitsInQuarter: 0,
          totalSpentInQuarter: 0,
          servicesUtilized: new Set(),
          appointments: []
        };
      }
      customerMap[phone].visitsInQuarter += 1;
      customerMap[phone].totalSpentInQuarter += (Number(app.totalAmount) || 0);
      app.services?.forEach(s => customerMap[phone].servicesUtilized.add(s.name));
      customerMap[phone].appointments.push(app);
    });
    
    return Object.values(customerMap)
      .map(c => ({
        ...c,
        servicesUtilized: Array.from(c.servicesUtilized).join(', ') || 'No services recorded'
      }))
      .sort((a, b) => b.totalSpentInQuarter - a.totalSpentInQuarter);
  }, [filteredAppointments]);

  const priorityInsights = useMemo(() => {
    if (priorityCustomerStats.length === 0) return null;
    const serviceFrequency = {};
    priorityCustomerStats.forEach((customer) => {
      customer.appointments.forEach((appointment) => {
        appointment.services?.forEach((service) => {
          if (service?.name) {
            serviceFrequency[service.name] = (serviceFrequency[service.name] || 0) + 1;
          }
        });
      });
    });

    const topService = Object.entries(serviceFrequency).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    return {
      totalRevenue: priorityCustomerStats.reduce((sum, c) => sum + (Number(c.totalSpentInQuarter) || 0), 0),
      totalVisits: priorityCustomerStats.reduce((sum, c) => sum + (Number(c.visitsInQuarter) || 0), 0),
      topService,
    };
  }, [priorityCustomerStats]);

  const totalPages = Math.ceil((
    reportView === 'APPOINTMENTS' ? filteredAppointments.length : 
    reportView === 'CUSTOMERS' ? customerStats.length : 
    priorityCustomerStats.length
  ) / itemsPerPage);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const data = 
      reportView === 'APPOINTMENTS' ? filteredAppointments : 
      reportView === 'CUSTOMERS' ? customerStats : 
      priorityCustomerStats;
    return data.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAppointments, customerStats, priorityCustomerStats, currentPage, reportView]);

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

  const getLoyaltyStatus = (totalVisits) => {
    if (totalVisits >= 10) return { label: 'VIP', class: 'vip' };
    if (totalVisits >= 5) return { label: 'Loyal', class: 'loyal' };
    return { label: 'Growing', class: 'growing' };
  };

  const clearFilters = () => {
    setStatusFilter('ALL');
    setDateFrom('');
    setDateTo('');
    setSearchTerm('');
  };

  const exportSingleAppointmentPDF = (appointment) => {
    try {
      const doc = new jsPDF();
      doc.setFontSize(22);
      doc.setTextColor(...exportBlue);
      doc.text("Guru Dev Hair Salon", 105, 20, { align: "center" });
      doc.setFontSize(16);
      doc.setTextColor(0);
      doc.text("Appointment Invoice", 105, 30, { align: "center" });
      doc.setDrawColor(...exportBlue);
      doc.line(20, 35, 190, 35);
      doc.setFontSize(11);
      doc.text(`Customer: ${appointment.customerName}`, 20, 45);
      doc.text(`Phone: ${appointment.phoneNumber}`, 20, 52);
      doc.text(`Date: ${format(parseISO(appointment.appointmentDate), 'MMM dd, yyyy')}`, 20, 59);
      doc.text(`Status: ${appointment.status}`, 20, 66);
      const tableColumn = ["Service Name", "Price"];
      const tableRows = appointment.services?.map(s => [s.name, `INR ${s.price || 0}`]) || [];
      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 75,
        theme: 'striped',
        headStyles: { fillColor: exportBlue, textColor: [255, 255, 255] },
      });
      doc.save(`Invoice_${appointment.customerName}_${appointment.appointmentDate}.pdf`);
      toast.success('Invoice generated');
    } catch (error) {
      toast.error('Failed to generate PDF');
    }
  };

  const exportToExcel = () => {
    try {
      let data;
      if (reportView === 'APPOINTMENTS') {
        data = filteredAppointments.map(app => ({
          Date: app.appointmentDate,
          Customer: app.customerName,
          Phone: app.phoneNumber,
          Status: app.status,
          Amount: app.totalAmount
        }));
      } else {
        data = customerStats.map(c => ({
          Customer: c.name,
          Phone: c.phone,
          Visits: c.totalVisits,
          Spent: c.totalSpent
        }));
      }
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Report");
      XLSX.writeFile(wb, `Salon_Report_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
    } catch (error) {
      toast.error('Excel export failed');
    }
  };

  const exportToPDF = () => {
    try {
      const doc = new jsPDF();
      doc.text("Salon Report", 14, 20);
      const tableColumn = reportView === 'APPOINTMENTS' ? ['Date', 'Customer', 'Status', 'Amount'] : ['Customer', 'Visits', 'Spent'];
      const tableRows = reportView === 'APPOINTMENTS' 
        ? filteredAppointments.map(a => [a.appointmentDate, a.customerName, a.status, a.totalAmount])
        : customerStats.map(c => [c.name, c.totalVisits, c.totalSpent]);
      autoTable(doc, { head: [tableColumn], body: tableRows, startY: 30 });
      doc.save("Salon_Report.pdf");
    } catch (error) {
      toast.error('PDF export failed');
    }
  };

  return (
    <div className="admin-reports-wrapper">
      <div className="mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">{t('admin.reports.title')}</h2>
          <p className="text-muted mb-0">{t('admin.reports.subtitle')}</p>
        </div>
        <div className="reports-export-actions m-0">
          <button onClick={exportToExcel} className="btn btn-outline-success d-flex align-items-center gap-2">
            <Table size={18} /> Export Excel
          </button>
          <button onClick={exportToPDF} className="btn btn-dark d-flex align-items-center gap-2">
            <FileText size={18} /> Export PDF
          </button>
        </div>
      </div>

      <section className="reports-toolbar mb-3">
        <div className="report-view-toggle d-flex p-1 rounded-3 gap-1 shadow-sm bg-white">
          <button className={`btn btn-sm px-4 py-2 ${reportView === 'APPOINTMENTS' ? 'btn-active' : 'btn-inactive'}`} onClick={() => handleReportViewChange('APPOINTMENTS')}>
            <Calendar size={16} className="me-2" /> Booking History
          </button>
          <button className={`btn btn-sm px-4 py-2 ${reportView === 'CUSTOMERS' ? 'btn-active' : 'btn-inactive'}`} onClick={() => handleReportViewChange('CUSTOMERS')}>
            <Users size={16} className="me-2" /> Frequent Customers
          </button>
          <button className={`btn btn-sm px-4 py-2 ${reportView === 'PRIORITY' ? 'btn-active' : 'btn-inactive'}`} onClick={() => handleReportViewChange('PRIORITY')}>
            <FileText size={16} className="me-2" /> Priority Report
          </button>
        </div>
      </section>

      {reportView !== 'PRIORITY' && (
        <div className="report-filters mb-3 bg-white p-3 rounded-3 shadow-sm">
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label small fw-bold">Status</label>
              <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
            <div className="col-md-5">
              <label className="form-label small fw-bold">Date Range</label>
              <div className="d-flex gap-2">
                <input type="date" className="form-control" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                <input type="date" className="form-control" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </div>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-bold">Search</label>
              <input type="text" className="form-control" placeholder="Search customer..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
          </div>
        </div>
      )}

      <div className="report-table-card bg-white rounded-3 shadow-sm">
        {reportView === 'PRIORITY' && priorityInsights && (
          <div className="priority-insight-bar d-flex gap-4 p-4 border-bottom bg-priority-light">
            <div className="priority-insight-item">
              <p className="insight-label small text-muted mb-0">QUARTERLY REVENUE</p>
              <h4 className="insight-value mb-0">{formatCurrency(priorityInsights.totalRevenue)}</h4>
            </div>
            <div className="priority-insight-item">
              <p className="insight-label small text-muted mb-0">TOP SERVICE</p>
              <h4 className="insight-value mb-0">{priorityInsights.topService}</h4>
            </div>
          </div>
        )}
        
        <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
          <h3 className="h6 fw-bold mb-0">
            {reportView === 'APPOINTMENTS' ? 'Booking Records' : reportView === 'CUSTOMERS' ? 'Customer Insights' : 'Priority Report'}
          </h3>
          <span className="badge bg-light text-dark">{paginatedData.length} records shown</span>
        </div>

        <div className="table-responsive">
          <table className="table mb-0">
            <thead className="table-light">
              {reportView === 'APPOINTMENTS' ? (
                <tr>
                  <th>No.</th>
                  <th>Customer</th>
                  <th>Date/Time</th>
                  <th>Status</th>
                  <th>Professional</th>
                  <th>{t('admin.reports.servicePhoto')}</th>
                  <th className="text-end">Amount</th>
                  <th className="text-center">Action</th>
                </tr>
              ) : reportView === 'CUSTOMERS' ? (
                <tr>
                  <th>No.</th>
                  <th>Customer</th>
                  <th>Member Since</th>
                  <th className="text-center">Visits</th>
                  <th className="text-end">Spent</th>
                  <th className="text-center">Action</th>
                </tr>
              ) : (
                <tr>
                  <th>Rank</th>
                  <th>Customer</th>
                  <th className="text-center">Visits (Qtr)</th>
                  <th className="text-end">Revenue (Qtr)</th>
                  <th>Services</th>
                  <th className="text-center">Action</th>
                </tr>
              )}
            </thead>
            <tbody>
              {paginatedData.map((item, index) => {
                const srNo = (currentPage - 1) * itemsPerPage + index + 1;
                if (reportView === 'APPOINTMENTS') {
                  return (
                    <tr key={item.id}>
                      <td>{srNo}</td>
                      <td>
                        <button 
                          className="btn btn-link p-0 text-start text-decoration-none"
                          onClick={() => navigate('/admin/customers', { state: { phone: item.phoneNumber } })}
                        >
                          <div className="fw-bold text-dark">{item.customerName}</div>
                          <div className="small text-muted">{item.phoneNumber}</div>
                        </button>
                      </td>
                      <td>
                        <div>{format(parseISO(item.appointmentDate), 'MMM dd, yyyy')}</div>
                        <div className="small text-muted">{item.timeSlot}</div>
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(item.status)}`}>{item.status}</span>
                      </td>
                      <td>{item.employee?.name || 'Unassigned'}</td>
                      <td>
                        {item.servicePhoto ? (
                          <button 
                            className="service-photo-button"
                            onClick={() => setSelectedServicePhoto(`${API_BASE_URL}${item.servicePhoto}`)}
                          >
                            <img 
                              src={`${API_BASE_URL}${item.servicePhoto}`} 
                              alt="Service" 
                              className="service-photo-img shadow-sm"
                            />
                          </button>
                        ) : (
                          <span className="text-muted small">
                            {t('admin.reports.noPhoto')}
                          </span>
                        )}
                      </td>
                      <td className="text-end fw-bold">{formatCurrency(item.totalAmount)}</td>
                      <td className="text-center">
                        <button className="btn btn-sm btn-outline-danger" onClick={() => exportSingleAppointmentPDF(item)}>PDF</button>
                      </td>
                    </tr>
                  );
                } else if (reportView === 'CUSTOMERS') {
                  return (
                    <tr key={item.phone}>
                      <td>{srNo}</td>
                      <td>
                        <div className="fw-bold">{item.name}</div>
                        <div className="small text-muted">{item.phone}</div>
                      </td>
                      <td>{format(parseISO(item.firstVisit), 'MMM yyyy')}</td>
                      <td className="text-center">{item.totalVisits}</td>
                      <td className="text-end fw-bold">{formatCurrency(item.totalSpent)}</td>
                      <td className="text-center">
                        <button className="btn btn-sm btn-outline-primary" onClick={() => navigate('/admin/customers', { state: { phone: item.phone } })}>History</button>
                      </td>
                    </tr>
                  );
                } else {
                  return (
                    <tr key={item.phone}>
                      <td>{srNo}</td>
                      <td>{item.name}</td>
                      <td className="text-center">{item.visitsInQuarter}</td>
                      <td className="text-end fw-bold">{formatCurrency(item.totalSpentInQuarter)}</td>
                      <td className="small">{item.servicesUtilized}</td>
                      <td className="text-center">
                        <button className="btn btn-sm btn-outline-primary" onClick={() => navigate('/admin/customers', { state: { phone: item.phone } })}>Insight</button>
                      </td>
                    </tr>
                  );
                }
              })}
            </tbody>
          </table>
          {paginatedData.length === 0 && (
            <div className="p-5 text-center text-muted">No records found.</div>
          )}
        </div>
        <div className="p-3 border-top">
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </div>
      </div>

      {/* Service Photo Viewer Modal */}
      {selectedServicePhoto && (
        <div className="service-photo-viewer" onClick={() => setSelectedServicePhoto(null)}>
          <div className="service-photo-viewer-dialog" onClick={(e) => e.stopPropagation()}>
            <button 
              className="service-photo-viewer-close"
              onClick={() => setSelectedServicePhoto(null)}
            >
              <X size={20} />
            </button>
            <img 
              src={selectedServicePhoto} 
              alt="Service Full View" 
              className="service-photo-viewer-image shadow-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
};
