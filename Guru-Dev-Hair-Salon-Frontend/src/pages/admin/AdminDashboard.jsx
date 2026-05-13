import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { AutoTranslate } from '../../components/common/AutoTranslate';
import { fetchDashboardData } from '../../api/dashboardApi';
import { getAllAppointments } from '../../api/appointmentApi';
import { Calendar, Users, IndianRupee, AlertCircle, TrendingUp, Trophy, Star } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import '../../styles/pages/admin/AdminDashboard.css';

export const AdminDashboard = () => {
  const { t } = useTranslation();
  const [dashboardData, setDashboardData] = useState({
    todayAppointments: 0,
    totalBookings: 0,
    totalCollection: 0,
    activeAdsCount: 0,
    bookingTrend: [],
    todaysSchedule: []
  });
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [dashData, allAppts] = await Promise.all([
        fetchDashboardData(),
        getAllAppointments()
      ]);
      setDashboardData(dashData);
      setAppointments(allAppts);
    } catch (error) {
      console.error("Failed to load dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Polling for real-time updates every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const topCustomers = useMemo(() => {
    const customerMap = {};
    appointments.forEach((app) => {
      const phone = app.phoneNumber;
      if (!customerMap[phone]) {
        customerMap[phone] = {
          name: app.customerName,
          phone: phone,
          totalVisits: 0,
          totalSpent: 0
        };
      }
      customerMap[phone].totalVisits += 1;
      customerMap[phone].totalSpent += (Number(app.amountPaid) || 0);
    });
    
    return Object.values(customerMap)
      .sort((a, b) => b.totalVisits - a.totalVisits || b.totalSpent - a.totalSpent)
      .slice(0, 5);
  }, [appointments]);

  if (loading) {
    return (
      <div className="admin-dashboard-wrapper d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">{t('common.loading')}</span>
        </div>
      </div>
    );
  }

  const { todayAppointments, totalBookings, totalCollection, activeAdsCount, bookingTrend, todaysSchedule } = dashboardData;

  const delayedAppointments = todaysSchedule.filter(app => app.status === 'DELAYED');

  return (
    <div className="admin-dashboard-wrapper">
      {/* Delay Alerts */}
      {delayedAppointments.length > 0 && (
        <div className="alert alert-danger mb-4 shadow-sm d-flex align-items-center gap-3">
          <AlertCircle className="text-danger" size={28} />
          <div>
            <h4 className="h6 fw-bold mb-1">{t('admin.dashboard.queueDelayDetected')}</h4>
            <p className="small mb-0">
              {t('admin.dashboard.queueDelayDesc', { count: delayedAppointments.length })}
            </p>
          </div>
          <button 
            className="btn btn-sm btn-outline-danger ms-auto"
            onClick={() => window.location.href = '/admin/appointments'}
          >
            {t('admin.dashboard.manageDelays')}
          </button>
        </div>
      )}

      {/* KPI Cards Row */}
      <div className="row g-4 mb-4">
        <div className="col-sm-6 col-lg-3">
          <div className="admin-kpi-card">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <p className="admin-kpi-label">{t('admin.dashboard.todayAppts')}</p>
                <h3 className="h2 fw-bold text-dark mb-0">{todayAppointments}</h3>
              </div>
              <div className="admin-kpi-icon icon-1">
                <Calendar size={24} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-lg-3">
          <div className="admin-kpi-card">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <p className="admin-kpi-label">{t('admin.dashboard.totalBookings')}</p>
                <h3 className="h2 fw-bold text-dark mb-0">{totalBookings}</h3>
              </div>
              <div className="admin-kpi-icon icon-2">
                <Users size={24} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-lg-3">
          <div className="admin-kpi-card">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <p className="admin-kpi-label">{t('admin.dashboard.estRevenue')}</p>
                <h3 className="h2 fw-bold text-dark mb-0">₹{totalCollection.toLocaleString('en-IN')}</h3>
              </div>
              <div className="admin-kpi-icon icon-3">
                <IndianRupee size={24} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-lg-3">
          <div className="admin-kpi-card">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <p className="admin-kpi-label">{t('admin.dashboard.activeAds')}</p>
                <h3 className="h2 fw-bold text-dark mb-0">{activeAdsCount}</h3>
              </div>
              <div className="admin-kpi-icon icon-4">
                <TrendingUp size={24} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        {/* Trend Chart */}
        <div className="col-lg-8">
          <div className="admin-chart-card h-100">
            <h3 className="h5 fw-bold text-dark mb-4 d-flex align-items-center gap-2">
              <TrendingUp size={20} className="text-primary" /> {t('admin.dashboard.bookingTrend')}
            </h3>
            <div className="admin-chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bookingTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dx={-10} allowDecimals={false} />
                  <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="bookings" fill="#A83228" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Schedule */}
        <div className="col-lg-4">
          <div className="admin-schedule-card h-100">
            <h3 className="h5 fw-bold text-dark mb-4 d-flex align-items-center gap-2">
              <Calendar size={20} className="text-primary" /> {t('admin.dashboard.todaysSchedule')}
            </h3>
            <div className="admin-schedule-list">
              {todaysSchedule.length === 0 ? (
                <div className="admin-empty-schedule">
                  <Calendar size={48} className="mb-3 opacity-25" />
                  <p className="text-muted small mb-0">{t('admin.dashboard.noAppointments')}</p>
                </div>
              ) : (
                <div className="d-grid gap-3">
                  {todaysSchedule.sort((a, b) => a.timeSlot.localeCompare(b.timeSlot)).map(app => {
                    const parsedTime = app.timeSlot.split(' ');
                    const hourText = parsedTime[0] || '';
                    const periodText = parsedTime[1] || '';

                    return (
                      <div key={app.id} className="admin-schedule-item">
                        <div className="admin-schedule-time-box">
                          <span className="hour">{hourText}</span>
                          <span className="period">{periodText}</span>
                        </div>
                        <div className="flex-grow-1">
                          <div className="d-flex align-items-center justify-content-between">
                            <h4 className="small fw-bold text-dark mb-0">
                              <AutoTranslate text={app.customerName} />
                            </h4>
                            {app.status === 'DELAYED' && (
                              <span className="badge bg-danger text-white x-small">{t('myBookings.status.delayed').toUpperCase()}</span>
                            )}
                          </div>
                          <p className="admin-schedule-meta">
                            {app.services?.map((s, idx) => (
                              <React.Fragment key={s.id}>
                                <AutoTranslate text={s.name} i18nKey={`services.items.${s.name}`} />
                                {idx < app.services.length - 1 ? ' + ' : ''}
                              </React.Fragment>
                            )) || t('common.services')} • {app.branch}'s
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Top Customers Section */}
      <div className="row g-4">
        <div className="col-12">
          <div className="admin-chart-card">
            <h3 className="h5 fw-bold text-dark mb-4 d-flex align-items-center gap-2">
              <Trophy size={20} className="text-warning" /> Top 5 Frequent Customers
            </h3>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="border-0 rounded-start">Rank</th>
                    <th className="border-0">Customer</th>
                    <th className="border-0 text-center">Total Visits</th>
                    <th className="border-0 text-end pe-4">Total Revenue</th>
                    <th className="border-0 text-center rounded-end">Level</th>
                  </tr>
                </thead>
                <tbody>
                  {topCustomers.map((customer, index) => (
                    <tr key={customer.phone}>
                      <td>
                        <div className={`rank-badge rank-${index + 1}`}>
                          {index + 1}
                        </div>
                      </td>
                      <td>
                        <div className="fw-bold text-dark">{customer.name}</div>
                        <div className="text-muted small">{customer.phone}</div>
                      </td>
                      <td className="text-center fw-bold">
                        {customer.totalVisits}
                      </td>
                      <td className="text-end pe-4 fw-black">
                        ₹{customer.totalSpent.toLocaleString('en-IN')}
                      </td>
                      <td className="text-center">
                        <span className={`badge ${customer.totalVisits > 5 ? 'bg-warning-subtle text-warning border-warning-subtle' : 'bg-info-subtle text-info border-info-subtle'} border px-3 py-2`}>
                          {customer.totalVisits > 5 ? <><Star size={12} className="me-1" /> VIP</> : 'Regular'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {topCustomers.length === 0 && (
                    <tr>
                      <td colSpan="5" className="text-center py-5 text-muted">No customer data available yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
