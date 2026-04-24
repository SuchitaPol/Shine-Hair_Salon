import React from 'react';
import { useSalonStore } from '../../store';
import { Calendar, Users, IndianRupee } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, parseISO, isToday } from 'date-fns';
import '../../styles/pages/admin/AdminDashboard.css';

export const AdminDashboard = () => {
  const { appointments, services, ads, fetchAds } = useSalonStore();

  React.useEffect(() => {
    fetchAds();
  }, [fetchAds]);

  const todayAppointments = appointments.filter(app => {
    try {
      return isToday(parseISO(app.appointmentDate)) && app.status?.toUpperCase() === 'CONFIRMED';
    } catch { return false; }
  });

  const totalRevenue = appointments
    .filter(app => app.status?.toUpperCase() === 'CONFIRMED' || app.status?.toUpperCase() === 'PENDING')
    .reduce((sum, app) => sum + (app.totalAmount || 0), 0);

  const activeAdsCount = ads.filter(ad => ad.active).length;

  // Simple chart data preparation
  const last7Days = Array.from({length: 7}).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = format(d, 'yyyy-MM-dd');
    const count = appointments.filter(a => a.appointmentDate === dateStr && (a.status?.toUpperCase() === 'CONFIRMED' || a.status?.toUpperCase() === 'PENDING')).length;
    return { name: format(d, 'MMM dd'), Bookings: count };
  }).reverse();

  return (
    <div className="admin-dashboard-wrapper">
      {/* KPI Cards Row */}
      <div className="row g-4 mb-2">
        <div className="col-sm-6 col-lg-3">
          <div className="admin-kpi-card">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <p className="admin-kpi-label">Today's Appts</p>
                <h3 className="h2 fw-bold text-dark mb-0">{todayAppointments.length}</h3>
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
                <h3 className="h2 fw-bold text-dark mb-0">{appointments.filter(a=>a.status?.toUpperCase() === 'CONFIRMED' || a.status?.toUpperCase() === 'PENDING').length}</h3>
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
                <p className="admin-kpi-label">Est. Revenue</p>
                <h3 className="h2 fw-bold text-dark mb-0">₹{totalRevenue}</h3>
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
                <MegaphoneIcon size={24} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Trend Chart */}
        <div className="col-lg-8">
          <div className="admin-chart-card">
            <h3 className="h5 fw-bold text-dark mb-4">Booking Trend (Last 7 Days)</h3>
            <div className="admin-chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={last7Days}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} dx={-10} allowDecimals={false} />
                  <Tooltip cursor={{fill: '#FFFDF0'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'}} />
                  <Bar dataKey="Bookings" fill="#FF8C00" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Schedule */}
        <div className="col-lg-4">
          <div className="admin-schedule-card">
            <h3 className="h5 fw-bold text-dark mb-4">Today's Schedule</h3>
            <div className="admin-schedule-list">
              {todayAppointments.length === 0 ? (
                <div className="admin-empty-schedule">
                   <Calendar size={48} className="mb-3 opacity-25" />
                   <p className="text-muted small mb-0">No appointments today.</p>
                </div>
              ) : (
                <div className="d-grid gap-3">
                  {todayAppointments.sort((a,b) => a.timeSlot.localeCompare(b.timeSlot)).map(app => {
                    const parsedTime = app.timeSlot.split(' ');
                    const hourText = parsedTime[0] || '';
                    const periodText = parsedTime[1] || '';
                    const serviceNames = app.services?.map(s => s.name).join(' + ') || 'Service';
                    
                    return (
                      <div key={app.id} className="admin-schedule-item">
                        <div className="admin-schedule-time-box">
                          <span className="hour">{hourText}</span>
                          <span className="period">{periodText}</span>
                        </div>
                        <div>
                          <h4 className="small fw-bold text-dark mb-0">{app.customerName}</h4>
                          <p className="admin-schedule-meta">{serviceNames} • {app.branch}'s</p>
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
    </div>
  );
};

const MegaphoneIcon = ({size=24}) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 11 18-5v12L3 14v-3z"></path><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path></svg>
);
