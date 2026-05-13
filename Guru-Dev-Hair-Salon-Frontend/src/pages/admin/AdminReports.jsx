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
import { format, isWithinInterval, parseISO, startOfDay, endOfDay } from 'date-fns';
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
  const exportBlue = [41, 128, 185];
  const exportBlueLight = [240, 248, 255];
  const { appointments, setAppointments } = useSalonStore();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [reportView, setReportView] = useState('APPOINTMENTS'); // 'APPOINTMENTS', 'CUSTOMERS', or 'PRIORITY'
  const [selectedServicePhoto, setSelectedServicePhoto] = useState(null);
  const navigate = useNavigate();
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

    return result.sort((first, second) => {
      const firstDate = new Date(`${first.appointmentDate} ${first.timeSlot}`);
      const secondDate = new Date(`${second.appointmentDate} ${second.timeSlot}`);
      return secondDate - firstDate;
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
      customerMap[phone].totalSpent += (Number(app.amountPaid) || 0);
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
    const now = new Date();
    const quarterStart = startOfQuarter(now);
    const quarterEnd = endOfQuarter(now);
    
    const customerMap = {};
    appointments.forEach((app) => {
      const appDate = parseISO(app.appointmentDate);
      if (isWithinInterval(appDate, { start: quarterStart, end: quarterEnd })) {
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
        customerMap[phone].totalSpentInQuarter += (Number(app.amountPaid) || 0);
        app.services?.forEach(s => customerMap[phone].servicesUtilized.add(s.name));
        customerMap[phone].appointments.push(app);
      }
    });
    
    return Object.values(customerMap)
      .map(c => ({
        ...c,
        servicesUtilized: Array.from(c.servicesUtilized).join(', ') || 'No services recorded'
      }))
      .sort((a, b) => b.totalSpentInQuarter - a.totalSpentInQuarter);
  }, [appointments]);

  const priorityInsights = useMemo(() => {
    const serviceFrequency = {};

    priorityCustomerStats.forEach((customer) => {
      customer.appointments.forEach((appointment) => {
        appointment.services?.forEach((service) => {
          if (!service?.name) {
            return;
          }
          serviceFrequency[service.name] = (serviceFrequency[service.name] || 0) + 1;
        });
      });
    });

    const topService =
      Object.entries(serviceFrequency).sort((first, second) => second[1] - first[1])[0]?.[0] || 'No services yet';

    return {
      totalRevenue: priorityCustomerStats.reduce((sum, customer) => sum + (Number(customer.totalSpentInQuarter) || 0), 0),
      totalVisits: priorityCustomerStats.reduce((sum, customer) => sum + (Number(customer.visitsInQuarter) || 0), 0),
      topService,
    };
  }, [priorityCustomerStats]);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, dateFrom, dateTo, searchTerm, reportView]);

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

  function formatCurrency(amount) {
    return `\u20B9${Number(amount || 0).toLocaleString('en-IN')}`;
  }

  const getLoyaltyStatus = (totalVisits) => {
    if (totalVisits >= 10) {
      return { label: 'VIP', class: 'vip' };
    }
    if (totalVisits >= 5) {
      return { label: 'Loyal', class: 'loyal' };
    }
    return { label: 'Growing', class: 'growing' };
  };

  const hasFilters = statusFilter !== 'ALL' || dateFrom || dateTo || searchTerm;
  const activeFilterChips = [
    statusFilter !== 'ALL' ? `${t('admin.schedules.status')}: ${t(`myBookings.status.${statusFilter.toLowerCase().replace(/_([a-z])/g, (m, p1) => p1.toUpperCase())}`) || statusFilter}` : null,
    dateFrom ? `${t('admin.reports.to')}: ${format(parseISO(dateFrom), 'MMM dd, yyyy')}` : null,
    dateTo ? `${t('admin.reports.to')}: ${format(parseISO(dateTo), 'MMM dd, yyyy')}` : null,
    searchTerm ? `${t('admin.reports.searchPlaceholder')}: ${searchTerm}` : null,
  ].filter(Boolean);

  const tableMeta = useMemo(() => {
    const totalRecords = 
      reportView === 'APPOINTMENTS' ? filteredAppointments.length : 
      reportView === 'CUSTOMERS' ? customerStats.length : 
      priorityCustomerStats.length;
    
    const currentRange =
      reportView === 'PRIORITY'
        ? `${format(startOfQuarter(new Date()), 'MMM dd')} - ${format(endOfQuarter(new Date()), 'MMM dd, yyyy')}`
        : (dateFrom || dateTo
          ? `${dateFrom ? format(parseISO(dateFrom), 'MMM dd, yyyy') : 'Start'} - ${
              dateTo ? format(parseISO(dateTo), 'MMM dd, yyyy') : 'Today'
            }`
          : 'All time');

    return [
      { label: 'View', value: 
          reportView === 'APPOINTMENTS' ? 'Booking ledger' : 
          reportView === 'CUSTOMERS' ? 'Customer insights' : 
          'Priority Report' 
      },
      { label: t('common.pagination.page'), value: totalRecords === 0 ? '0 of 0' : `${currentPage} of ${Math.max(totalPages, 1)}` },
      { label: 'Date range', value: currentRange },
      { label: t('admin.reports.resultsCount', { count: totalRecords }), value: `${totalRecords} record${totalRecords === 1 ? '' : 's'}` },
    ];
  }, [reportView, filteredAppointments.length, customerStats.length, priorityCustomerStats.length, dateFrom, dateTo, currentPage, totalPages]);
  }, [reportView, filteredAppointments.length, customerStats.length, dateFrom, dateTo, currentPage, totalPages, t]);



  const clearFilters = () => {
    setStatusFilter('ALL');
    setDateFrom('');
    setDateTo('');
    setSearchTerm('');
  };

  const exportPriorityPDF = () => {
    try {
      const doc = new jsPDF('l', 'mm', 'a4');
      const now = new Date();
      const qRange = `${format(startOfQuarter(now), 'MMM dd')} - ${format(endOfQuarter(now), 'MMM dd, yyyy')}`;

      doc.setFontSize(20);
      doc.setTextColor(...exportBlue);
      doc.text(`Priority Customers Report (${qRange})`, 14, 22);

      const tableColumn = ['Name', 'Mobile No.', 'Visits in Quarter', 'Total Spent', 'Services Utilized'];
      const tableRows = priorityCustomerStats.map((c) => [
        c.name,
        c.phone,
        c.visitsInQuarter,
        `INR ${c.totalSpentInQuarter.toLocaleString('en-IN')}`,
        c.servicesUtilized,
      ]);

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 30,
        theme: 'grid',
        headStyles: { fillColor: exportBlue, textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: exportBlueLight },
        styles: { overflow: 'linebreak', cellWidth: 'wrap' },
        columnStyles: { 4: { cellWidth: 'auto' } }
      });

      doc.save(`Priority_Customers_Report_${format(now, 'yyyy-MM-dd')}.pdf`);
      toast.success('Priority report generated successfully');
    } catch (error) {
      console.error('Priority PDF Export Error:', error);
      toast.error('Failed to generate priority report');
    }
  };

  const exportCustomerPDF = (customer) => {
    try {
      const doc = new jsPDF();

      doc.setFontSize(20);
      doc.setTextColor(...exportBlue);
      doc.text(`Customer Report: ${customer.name}`, 14, 22);

      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Phone: ${customer.phone}`, 14, 30);
      doc.text(`Total Visits: ${customer.totalVisits || customer.visitsInQuarter}`, 14, 37);
      doc.text(`Total Spent: INR ${(customer.totalSpent || customer.totalSpentInQuarter).toLocaleString('en-IN')}`, 14, 44);
      if (customer.lastVisit) {
        doc.text(`Last Visit: ${format(parseISO(customer.lastVisit), 'MMM dd, yyyy')}`, 14, 51);
      }

      const tableColumn = ['Date', 'Status', 'Services', 'Employee', 'Amount'];
      const tableRows = customer.appointments.map((app) => [
        format(parseISO(app.appointmentDate), 'MMM dd, yyyy'),
        app.status || 'N/A',
        app.services?.map((s) => s.name).join(', ') || 'None',
        app.employee?.name || 'N/A',
        `INR ${app.amountPaid || 0}`,
      ]);

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 58,
        theme: 'grid',
        headStyles: { fillColor: exportBlue, textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: exportBlueLight },
      });

      doc.save(`Customer_Report_${customer.name}_${customer.phone}.pdf`);
      toast.success(`Report for ${customer.name} generated successfully`);
    } catch (error) {
      console.error('Customer PDF Export Error:', error);
      toast.error('Failed to generate customer report');
    }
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
      doc.text(`Customer Name: ${appointment.customerName}`, 20, 45);
      doc.text(`Phone Number: ${appointment.phoneNumber}`, 20, 52);
      doc.text(`Date: ${format(parseISO(appointment.appointmentDate), 'MMM dd, yyyy')}`, 20, 59);
      doc.text(`Time Slot: ${appointment.timeSlot}`, 20, 66);
      doc.text(`Status: ${appointment.status}`, 20, 73);
      doc.text(`Assigned To: ${appointment.employee?.name || 'Not Assigned'}`, 20, 80);

      const tableColumn = ["Service Name", "Price"];
      const tableRows = appointment.services?.map(service => [
        service.name,
        `INR ${service.price || 0}`
      ]) || [];

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 90,
        theme: 'striped',
        headStyles: { fillColor: exportBlue, textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: exportBlueLight },
      });

      const finalY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(12);
      doc.text(`Total Amount: INR ${appointment.totalAmount || 0}`, 140, finalY);
      doc.text(`Paid Amount: INR ${appointment.amountPaid || 0}`, 140, finalY + 7);
      
      const due = (appointment.totalAmount || 0) - (appointment.amountPaid || 0);
      if (due > 0) {
        doc.setTextColor(220, 53, 69);
        doc.text(`Due Amount: INR ${due}`, 140, finalY + 14);
      }

      doc.save(`Appointment_${appointment.customerName}_${appointment.appointmentDate}.pdf`);
      toast.success('Appointment PDF generated successfully');
    } catch (error) {
      console.error('Single Appointment PDF Export Error:', error);
      toast.error('Failed to generate appointment PDF');
    }
  };

  const exportToExcel = () => {
    try {
      let data;
      if (reportView === 'APPOINTMENTS') {
        data = filteredAppointments.map((appointment) => ({
          Date: appointment.appointmentDate,
          Time: appointment.timeSlot,
          Customer: appointment.customerName,
          Phone: appointment.phoneNumber,
          Status: appointment.status,
          Services: appointment.services?.map((service) => service.name).join(', '),
          Employee: appointment.employee?.name || 'Unassigned',
          'Total Amount': appointment.totalAmount,
          'Paid Amount': appointment.amountPaid || 0,
          'Due Amount': (appointment.totalAmount || 0) - (appointment.amountPaid || 0),
        }));
      } else if (reportView === 'CUSTOMERS') {
        data = customerStats.map((c) => ({
          Customer: c.name,
          Phone: c.phone,
          'Total Visits': c.totalVisits,
          'Total Spent': c.totalSpent,
          'Last Visit': c.lastVisit,
        }));
      } else {
        data = priorityCustomerStats.map((c) => ({
          Customer: c.name,
          Phone: c.phone,
          'Visits in Quarter': c.visitsInQuarter,
          'Total Spent': c.totalSpentInQuarter,
          'Services Utilized': c.servicesUtilized,
        }));
      }

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, reportView);
      XLSX.writeFile(workbook, `Salon_${reportView}_Report_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
      toast.success('Excel report generated successfully');
    } catch (error) {
      console.error('Excel Export Error:', error);
      toast.error('Failed to generate Excel report');
    }
  };

  const exportToPDF = () => {
    if (reportView === 'PRIORITY') {
      exportPriorityPDF();
      return;
    }
    try {
      const doc = new jsPDF();

      doc.setFontSize(20);
      doc.setTextColor(...exportBlue);
      doc.text(`Guru Dev Hair Salon - ${reportView === 'APPOINTMENTS' ? 'Booking' : 'Customer'} Report`, 14, 22);

      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Generated on: ${format(new Date(), 'PPPP')}`, 14, 30);
      doc.text(`Total Records: ${reportView === 'APPOINTMENTS' ? filteredAppointments.length : customerStats.length}`, 14, 37);

      let tableColumn, tableRows;
      if (reportView === 'APPOINTMENTS') {
        tableColumn = ['Date', 'Customer', 'Phone', 'Status', 'Services', 'Amount'];
        tableRows = filteredAppointments.map((appointment) => [
          appointment.appointmentDate ? format(parseISO(appointment.appointmentDate), 'MMM dd, yyyy') : 'N/A',
          appointment.customerName || 'N/A',
          appointment.phoneNumber || 'N/A',
          appointment.status || 'N/A',
          appointment.services?.map((service) => service.name).join(', ') || 'None',
          `INR ${appointment.amountPaid || 0}`,
        ]);
      } else {
        tableColumn = ['Customer', 'Phone', 'Visits', 'Total Spent', 'Last Visit'];
        tableRows = customerStats.map((c) => [
          c.name,
          c.phone,
          c.totalVisits,
          `INR ${c.totalSpent}`,
          format(parseISO(c.lastVisit), 'MMM dd, yyyy'),
        ]);
      }

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 50,
        theme: 'grid',
        headStyles: { fillColor: exportBlue, textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: exportBlueLight },
      });

      doc.save(`Salon_${reportView}_Report_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
      toast.success('PDF report generated successfully');
    } catch (error) {
      console.error('PDF Export Error:', error);
      toast.error('Failed to generate PDF report');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'COMPLETED':
        return 'bg-success-subtle text-success border-success-subtle';
      case 'PENDING':
        return 'bg-warning-subtle text-warning border-warning-subtle';
      case 'CONFIRMED':
        return 'bg-primary-subtle text-primary border-primary-subtle';
      case 'CANCELLED':
      case 'REJECTED':
        return 'bg-danger-subtle text-danger border-danger-subtle';
      case 'IN_PROGRESS':
        return 'bg-info-subtle text-info border-info-subtle';
      case 'DELAYED':
        return 'bg-danger text-white';
      default:
        return 'bg-light text-dark';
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
          <button
            onClick={exportToExcel}
            className="btn btn-outline-success d-flex align-items-center gap-2 px-3 py-2 rounded-3 shadow-sm transition-all hover-lift"
          >
            <Table size={18} />
            <span className="fw-bold">Export Excel</span>
          </button>
          <button
            onClick={exportToPDF}
            className="btn btn-dark d-flex align-items-center gap-2 px-3 py-2 rounded-3 shadow-sm transition-all hover-lift"
          >
            <FileText size={18} />
            <span className="fw-bold">Export PDF</span>
          </button>
        </div>
      </div>

      <section className="reports-toolbar mb-3">
        <div className="reports-toolbar-actions w-100 justify-content-between">
          <div className="report-view-toggle d-flex p-1 rounded-3 gap-1 shadow-sm">
            <button
              className={`btn btn-sm px-4 py-2 rounded-2 fw-bold transition-all ${
                reportView === 'APPOINTMENTS' ? 'btn-active' : 'btn-inactive'
              }`}
              onClick={() => setReportView('APPOINTMENTS')}
            >
              <Calendar size={16} className="me-2" />
              Booking History
            </button>
            <button
              className={`btn btn-sm px-4 py-2 rounded-2 fw-bold transition-all ${
                reportView === 'CUSTOMERS' ? 'btn-active' : 'btn-inactive'
              }`}
              onClick={() => setReportView('CUSTOMERS')}
            >
              <Users size={16} className="me-2" />
              Frequent Customers
            </button>
            <button
              className={`btn btn-sm px-4 py-2 rounded-2 fw-bold transition-all ${
                reportView === 'PRIORITY' ? 'btn-active' : 'btn-inactive'
              }`}
              onClick={() => setReportView('PRIORITY')}
            >
              <FileText size={16} className="me-2" />
              Priority Report
            </button>
          </div>
        </div>
      </section>

      <div className="report-filters mb-3">
        <div className="reports-filters-header">
          <div>
            <h3 className="chart-title mb-1">Filter and Search</h3>
          </div>
          <div className="reports-filter-actions">
            <span className="reports-record-chip">
              <Filter size={14} />
              {activeFilterChips.length} Active
            </span>
            {hasFilters && (
              <button className="btn btn-sm btn-link text-decoration-none reports-clear-btn" onClick={clearFilters}>
                {t('admin.reports.clearFilters')}
              </button>
            )}
          </div>
        </div>

        <div className="row g-3 w-100 align-items-end m-0">
          <div className="col-md-3">
            <label className="form-label small fw-bold text-muted mb-1 ms-1">{t('admin.schedules.status')}</label>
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
            <label className="form-label small fw-bold text-muted mb-1 ms-1">Select Date Range</label>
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
            <label className="form-label small fw-bold text-muted mb-1 ms-1">Search Customer</label>
            <div className="filter-group">
              <Search size={18} className="text-muted" />
              <input 
                type="text" 
                className="form-control" 
                placeholder={t('admin.reports.searchPlaceholder')}
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
          </div>
        </div>

        {hasFilters && (
          <div className="reports-active-filters">
            {activeFilterChips.map((chip) => (
              <span key={chip} className="reports-active-filter-pill">
                {chip}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="report-table-card">
        {reportView === 'PRIORITY' && priorityInsights && (
          <div className="priority-insight-bar d-flex gap-4 p-4 border-bottom bg-priority-light">
            <div className="priority-insight-item">
              <p className="insight-label">QUARTERLY REVENUE</p>
              <h4 className="insight-value text-priority">{formatCurrency(priorityInsights.totalRevenue)}</h4>
            </div>
            <div className="priority-divider"></div>
            <div className="priority-insight-item">
              <p className="insight-label">QUARTERLY VISITS</p>
              <h4 className="insight-value">{priorityInsights.totalVisits}</h4>
            </div>
            <div className="priority-divider"></div>
            <div className="priority-insight-item">
              <p className="insight-label">TRENDING SERVICE</p>
              <h4 className="insight-value text-dark d-flex align-items-center gap-2">
                <Trophy size={18} className="text-warning" /> {priorityInsights.topService}
              </h4>
            </div>
          </div>
        )}
        <div className="report-table-header d-flex justify-content-between align-items-center gap-3 flex-wrap">
          <div>
            <h3 className="chart-title mb-0">
              {reportView === 'APPOINTMENTS' ? 'Booking History' : 
               reportView === 'CUSTOMERS' ? 'Frequent Customers' : 
               'Priority Customers Report'}
            </h3>
          </div>
          <span className="reports-record-chip">
            <Clock3 size={14} />
            {reportView === 'APPOINTMENTS' ? filteredAppointments.length : 
             reportView === 'CUSTOMERS' ? customerStats.length : 
             priorityCustomerStats.length} Records
            <h3 className="chart-title mb-0">{reportView === 'APPOINTMENTS' ? t('admin.reports.apptRecords') : 'Frequent Customers'}</h3>
          </div>
          <span className="reports-record-chip">
            <Clock3 size={14} />
            {t('admin.reports.resultsCount', { count: reportView === 'APPOINTMENTS' ? filteredAppointments.length : customerStats.length })}
          </span>
        </div>

        <div className="table-responsive">
          <table className={`table report-table ${reportView === 'PRIORITY' ? 'priority-mode' : reportView === 'CUSTOMERS' ? 'loyalty-mode' : ''}`}>
            <thead>
              {reportView === 'APPOINTMENTS' ? (
                <tr>
                  <th className="text-center">Sr. No.</th>
                  <th>{t('admin.reports.customer')}</th>
                  <th>{t('admin.reports.dateTime')}</th>
                  <th>{t('admin.schedules.status')}</th>
                  <th>{t('admin.employees.professional')}</th>
                  <th>{t('admin.reports.servicePhoto')}</th>
                  <th>{t('admin.layout.services')}</th>
                  <th className="text-end">{t('admin.reports.amount')}</th>
                  <th className="text-center">{t('admin.employees.actions')}</th>
                </tr>
              ) : reportView === 'CUSTOMERS' ? (
                <tr>
                  <th className="text-center">Sr. No.</th>
                  <th>Loyal Customer</th>
                  <th>Member Since</th>
                  <th className="text-center">Loyalty Status</th>
                  <th className="text-center">Total Visits</th>
                  <th className="text-end">Lifetime Spend</th>
                  <th className="text-center">Action</th>
                  <th>{t('admin.reports.customer')}</th>
                  <th>{t('contact.phoneNumber')}</th>
                  <th className="text-center">Total Visits</th>
                  <th className="text-end">Total Spent</th>
                  <th>Last Visit</th>
                  <th className="text-center">{t('admin.employees.actions')}</th>
                </tr>
              ) : (
                <tr>
                  <th className="text-center">Rank</th>
                  <th>Priority Customer</th>
                  <th>Contact Info</th>
                  <th className="text-center">Visits (This Qtr)</th>
                  <th className="text-end">Revenue (This Qtr)</th>
                  <th>Services Mix</th>
                  <th className="text-center">Profile</th>
                </tr>
              )}
            </thead>
            <tbody>
              {paginatedData.map((item, index) => {
                if (reportView === 'APPOINTMENTS') {
                  const appointment = item;
                  return (
                    <tr key={appointment.id}>
                      <td className="text-center fw-bold text-muted">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </td>
                      <td>
                        <div className="reports-person-cell">
                          <div
                            className="reports-person-copy cursor-pointer hover-text-primary"
                            onClick={() => navigate('/admin/customer-history', { state: { phone: appointment.phoneNumber } })}
                          >
                            <p className="fw-bold mb-0 text-dark">
                              <AutoTranslate text={appointment.customerName} />
                            </p>
                            <p className="text-muted mb-0 small d-flex align-items-center gap-1">
                              <Users size={12} /> {appointment.phoneNumber}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="reports-date-block">
                          <p className="mb-0 fw-medium">{format(parseISO(appointment.appointmentDate), 'MMM dd, yyyy')}</p>
                          <p className="text-muted mb-0 small d-flex align-items-center gap-1">
                            <Clock3 size={12} /> {appointment.timeSlot}
                          </p>
                        </div>
                      </td>
                      <td>
                        <span className={`badge border px-3 py-2 ${getStatusBadgeClass(appointment.status)}`}>
                          {t(`myBookings.status.${appointment.status.toLowerCase().replace(/_([a-z])/g, (m, p1) => p1.toUpperCase())}`) || appointment.status}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div className="bg-light rounded-circle p-1" style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span className="small fw-bold">{appointment.employee?.name?.charAt(0) || 'N'}</span>
                          </div>
                          <span className="fw-medium">
                            {appointment.employee?.name ? (
                              <AutoTranslate text={appointment.employee.name} i18nKey={`admin.employees.stylistNames.${appointment.employee.name.trim()}`} />
                            ) : t('admin.reports.notAssigned')}
                          </span>
                        </div>
                      </td>
                      <td>
                        {appointment.servicePhoto ? (
                          <button
                            type="button"
                            className="service-photo-button"
                            onClick={() => setSelectedServicePhoto(`${API_BASE_URL}${appointment.servicePhoto}`)}
                            title="Preview service photo"
                          >
                            <img
                              src={`${API_BASE_URL}${appointment.servicePhoto}`}
                              alt={`${appointment.customerName} service`}
                              className="service-photo-img"
                            />
                          </button>
                        ) : (
                          <span className="small text-muted italic">{t('admin.reports.noPhoto')}</span>
                        )}
                      </div>
                    </td>
                    <td className="text-center">
                      <div className="d-flex align-items-center justify-content-center gap-2">
                        <button
                          className="btn btn-sm btn-primary rounded-pill px-3"
                          onClick={() => navigate('/admin/customers', { state: { phone: appointment.phoneNumber } })}
                        >
                          History <ChevronRight size={14} />
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger border rounded-pill px-3 d-flex align-items-center gap-1"
                          onClick={() => exportSingleAppointmentPDF(appointment)}
                          title="Download PDF"
                        >
                          <FileText size={14} /> PDF
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : reportView === 'CUSTOMERS' ? (
                paginatedData.map((customer, index) => {
                  const status = getLoyaltyStatus(customer.totalVisits);
                  return (
                    <tr key={customer.phone} className="loyalty-row">
                      <td className="text-center fw-bold text-muted">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </td>
                      <td>
                        <p className="fw-bold mb-0 text-dark">{customer.name}</p>
                        <p className="text-muted mb-0 small">{customer.phone}</p>
                      </td>
                      <td>
                        <p className="mb-0 fw-medium">{format(parseISO(customer.firstVisit), 'MMM yyyy')}</p>
                      </td>
                      <td className="text-center">
                        <span className={`loyalty-badge ${status.class}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="text-center">
                        <span className="loyalty-count-pill">
                          {customer.totalVisits} Visits
                        </span>
                      </td>
                      <td className="text-end">
                        <p className="fw-black text-indigo mb-0">{formatCurrency(customer.totalSpent)}</p>
                      </td>
                      <td>
                        <div className="report-service-tags">
                          {appointment.services?.map((service, idx) => (
                            <span key={idx} className="small badge bg-white border text-secondary fw-normal">
                              {t(`services.items.${service.name}`, service.name)}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <div className="text-end pe-4">
                          <p className="fw-black text-dark mb-0">{formatCurrency(appointment.totalAmount)}</p>
                          {appointment.amountPaid > 0 && (
                            <p className="small text-success mb-0 fw-bold">{t('admin.reports.paidAmount', { count: appointment.amountPaid })}</p>
                          )}
                          {appointment.totalAmount > (appointment.amountPaid || 0) && (
                            <p className="x-small text-danger mb-0 fw-bold">
                              {formatCurrency(appointment.totalAmount - (appointment.amountPaid || 0))} Due
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="d-flex align-items-center justify-content-center gap-2">
                          <button
                            className="btn btn-sm btn-loyalty-outline rounded-pill px-3"
                            onClick={() => navigate('/admin/customers', { state: { phone: customer.phone } })}
                          >
                            Timeline
                            className="btn btn-sm btn-primary rounded-pill px-3"
                            onClick={() => navigate('/admin/customer-history', { state: { phone: appointment.phoneNumber } })}
                          >
                            History <ChevronRight size={14} />
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger border rounded-pill px-3 d-flex align-items-center gap-1"
                            onClick={() => exportSingleAppointmentPDF(appointment)}
                            title="Download PDF"
                          >
                            <FileText size={14} /> PDF
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                paginatedData.map((customer, index) => {
                  const rank = (currentPage - 1) * itemsPerPage + index + 1;
                  return (
                    <tr key={customer.phone} className={rank <= 3 ? 'priority-top-row' : ''}>
                      <td className="text-center">
                        {rank <= 3 ? (
                          <div className={`priority-rank-badge rank-${rank}`}>
                            <Trophy size={14} />
                          </div>
                        ) : (
                          <span className="fw-bold text-muted">{rank}</span>
                        )}
                      </td>
                      <td>
                        <p className="fw-black mb-0 text-dark">{customer.name}</p>
                        {rank <= 3 && <span className="x-small text-priority fw-bold">TOP CONTRIBUTOR</span>}
                } else {
                  const customer = item;
                  return (
                    <tr key={customer.phone}>
                      <td className="text-center fw-bold text-muted">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </td>
                      <td>
                        <p className="fw-bold mb-0 text-dark">
                          <AutoTranslate text={customer.name} />
                        </p>
                      </td>
                      <td>
                        <p className="text-muted mb-0 small d-flex align-items-center gap-1">
                          <Users size={12} /> {customer.phone}
                        </p>
                      </td>
                      <td className="text-center">
                        <span className="priority-visit-count">
                          {customer.visitsInQuarter}
                        </span>
                      </td>
                      <td className="text-end">
                        <p className="fw-black text-priority mb-0">{formatCurrency(customer.totalSpentInQuarter)}</p>
                      </td>
                      <td>
                        <div className="report-service-tags">
                          {customer.servicesUtilized.split(', ').map((s, i) => (
                            <span key={i} className="priority-service-tag">
                              {s}
                            </span>
                          ))}
                        </div>
                        <span className="reports-stat-pill">
                          {customer.totalVisits} Visits
                        </span>
                      </td>
                      <td className="text-end">
                        <p className="fw-black text-dark mb-0">{formatCurrency(customer.totalSpent)}</p>
                      </td>
                      <td>
                        <p className="mb-0 fw-medium">{format(parseISO(customer.lastVisit), 'MMM dd, yyyy')}</p>
                      </td>
                      <td className="text-center">
                        <div className="d-flex align-items-center justify-content-center gap-2">
                          <button
                            className="btn btn-sm btn-priority-outline rounded-pill px-3"
                            onClick={() => navigate('/admin/customers', { state: { phone: customer.phone } })}
                          >
                            Insight
                            className="btn btn-sm btn-primary rounded-pill px-3"
                            onClick={() => navigate('/admin/customer-history', { state: { phone: customer.phone } })}
                          >
                            History <ChevronRight size={14} />
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger border rounded-pill px-3 d-flex align-items-center gap-1"
                            onClick={() => exportCustomerPDF(customer)}
                            title="Download PDF"
                          >
                            <FileText size={14} /> Report
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
                }
              })}
            </tbody>
          </table>

          {paginatedData.length === 0 && (
            <div className="reports-empty-state">
              <div className="mb-3 opacity-25">
                <Search size={48} />
              </div>
              <h4 className="reports-empty-title">{t('admin.reports.noResults')}</h4>
              <p className="text-muted fw-medium mb-3">Adjust the current filters or clear them to load more report data.</p>
              <button className="btn btn-link btn-sm text-decoration-none" onClick={clearFilters}>
                {t('admin.reports.clearFilters')}
              </button>
            </div>
          )}
        </div>

        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      </div>

      {selectedServicePhoto && (
        <div
          className="service-photo-viewer"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedServicePhoto(null)}
        >
          <div className="service-photo-viewer-dialog" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="service-photo-viewer-close"
              onClick={() => setSelectedServicePhoto(null)}
              aria-label="Close preview"
            >
              <X size={18} />
            </button>
            <img src={selectedServicePhoto} alt="Service preview" className="service-photo-viewer-image" />
          </div>
        </div>
      )}
    </div>
  );
};