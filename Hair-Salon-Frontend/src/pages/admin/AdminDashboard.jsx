import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { AutoTranslate } from '../../components/common/AutoTranslate';
import { fetchDashboardData } from '../../api/dashboardApi';
import { Calendar, Users, IndianRupee, TrendingUp, AlertCircle, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import '../../styles/pages/admin/AdminDashboard.css';

export const AdminDashboard = () => {
  const formatCurrency = (amount) => `\u20B9${Number(amount || 0).toLocaleString('en-IN')}`;
  const { t } = useTranslation();
  const [dashboardData, setDashboardData] = useState({
    todayAppointments: 0,
    totalBookings: 0,
    totalCollection: 0,
    activeAdsCount: 0,
    bookingTrend: [],
    todaysSchedule: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      const dashData = await fetchDashboardData();
      if (dashData) {
        setDashboardData({
          todayAppointments: dashData.todayAppointments || 0,
          totalBookings: dashData.totalBookings || 0,
          totalCollection: dashData.totalCollection || 0,
          activeAdsCount: dashData.activeAdsCount || 0,
          bookingTrend: dashData.bookingTrend || [],
          todaysSchedule: dashData.todaysSchedule || []
        });
      }
      setError(null);
    } catch (err) {
      console.error("Failed to load dashboard data", err);
      setError("Unable to connect to backend. Please check if the server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const { todayAppointments, totalBookings, totalCollection, activeAdsCount, bookingTrend, todaysSchedule } = dashboardData;
  
  const delayedAppointments = useMemo(() => 
    (todaysSchedule || []).filter(app => app.status === 'DELAYED'),
    [todaysSchedule]
  );

  return (
    <div className="admin-dashboard-wrapper">
      {/* STATUS OVERLAY FOR DEBUGGING */}
      {(loading && dashboardData.totalBookings === 0) && (
        <div className="alert alert-info d-flex align-items-center gap-2 shadow-sm mb-4">
          <Info size={20} />
          <span>{t('common.loading')} Fetching latest data from server...</span>
        </div>
      )}

      {error && (
        <div className="alert alert-warning d-flex align-items-center gap-2 shadow-sm mb-4">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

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
                <h3 className="h2 fw-bold text-dark mb-0">{formatCurrency(totalCollection)}</h3>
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
        <div className="col-lg-8">
          <div className="admin-chart-card h-100">
            <h3 className="h5 fw-bold text-dark mb-4 d-flex align-items-center gap-2">
              <TrendingUp size={20} className="text-primary" /> {t('admin.dashboard.bookingTrend')}
            </h3>
            <div className="admin-chart-container" style={{ minHeight: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bookingTrend && bookingTrend.length > 0 ? bookingTrend : [{name: 'No Data', bookings: 0}]}>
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

        <div className="col-lg-4">
          <div className="admin-schedule-card h-100">
            <h3 className="h5 fw-bold text-dark mb-4 d-flex align-items-center gap-2">
              <Calendar size={20} className="text-primary" /> {t('admin.dashboard.todaysSchedule')}
            </h3>
            <div className="admin-schedule-list">
              {(!todaysSchedule || todaysSchedule.length === 0) ? (
                <div className="admin-empty-schedule d-flex flex-column align-items-center justify-content-center py-5 opacity-50">
                  <Calendar size={48} className="mb-3" />
                  <p className="text-muted small mb-0">{t('admin.dashboard.noAppointments')}</p>
                </div>
              ) : (
                <div className="d-grid gap-3">
                  {[...todaysSchedule].sort((a, b) => (a.timeSlot || "").localeCompare(b.timeSlot || "")).map((app) => {
                    const parsedTime = (app.timeSlot || "").split(' ');
                    const hourText = parsedTime[0] || '';
                    const periodText = parsedTime[1] || '';
                    const serviceNames = app.services?.map((service) => service.name).join(' + ') || 'Service';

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
                            {app.services && app.services.length > 0 ? (
                              app.services.map((s, idx) => (
                                <React.Fragment key={s.id || idx}>
                                  <AutoTranslate text={s.name} i18nKey={`services.items.${s.name}`} />
                                  {idx < app.services.length - 1 ? ' + ' : ''}
                                </React.Fragment>
                              ))
                            ) : t('common.services')} • {app.branch || 'Salon'}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
