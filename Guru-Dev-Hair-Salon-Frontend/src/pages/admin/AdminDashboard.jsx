import React, { useState, useEffect } from 'react';
import { fetchDashboardData } from '../../api/dashboardApi';
import { Calendar, Users, IndianRupee, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import '../../styles/pages/admin/AdminDashboard.css';

export const AdminDashboard = () => {
  const formatCurrency = (amount) => `\u20B9${Number(amount || 0).toLocaleString('en-IN')}`;
  const [dashboardData, setDashboardData] = useState({
    todayAppointments: 0,
    totalBookings: 0,
    totalCollection: 0,
    activeAdsCount: 0,
    bookingTrend: [],
    todaysSchedule: []
  });
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const dashData = await fetchDashboardData();
      setDashboardData(dashData);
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

  if (loading) {
    return (
      <div className="admin-dashboard-wrapper d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const { todayAppointments, totalBookings, totalCollection, activeAdsCount, bookingTrend, todaysSchedule } = dashboardData;

  return (
    <div className="admin-dashboard-wrapper">
      <div className="row g-4 mb-4">
        <div className="col-sm-6 col-lg-3">
          <div className="admin-kpi-card">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <p className="admin-kpi-label">Today's Appts</p>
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
                <p className="admin-kpi-label">Total Bookings</p>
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
                <p className="admin-kpi-label">Total Collection</p>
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
                <p className="admin-kpi-label">Active Ads</p>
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
              <TrendingUp size={20} className="text-primary" /> Booking Trend (Last 7 Days)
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

        <div className="col-lg-4">
          <div className="admin-schedule-card h-100">
            <h3 className="h5 fw-bold text-dark mb-4 d-flex align-items-center gap-2">
              <Calendar size={20} className="text-primary" /> Today's Schedule
            </h3>
            <div className="admin-schedule-list">
              {todaysSchedule.length === 0 ? (
                <div className="admin-empty-schedule">
                  <Calendar size={48} className="mb-3 opacity-25" />
                  <p className="text-muted small mb-0">No appointments today.</p>
                </div>
              ) : (
                <div className="d-grid gap-3">
                  {todaysSchedule.sort((a, b) => a.timeSlot.localeCompare(b.timeSlot)).map((app) => {
                    const parsedTime = app.timeSlot.split(' ');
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
                            <h4 className="small fw-bold text-dark mb-0">{app.customerName}</h4>
                            {app.status === 'DELAYED' && (
                              <span className="badge bg-danger text-white x-small">DELAYED</span>
                            )}
                          </div>
                          <p className="admin-schedule-meta">{serviceNames} &bull; {app.branch}</p>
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
