import React, { useEffect } from 'react';
import { Download, Filter } from 'lucide-react';
import { useSalonStore } from '../../store';
import '../../styles/pages/admin/AdminReports.css';
import { getAllAppointments } from '../../api/appointmentApi';
import { getAllEmployees } from '../../api/employeeApi';

export const AdminReports = () => {
  const { appointments, setAppointments, setEmployees } = useSalonStore();

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (appointments.length === 0) {
          const appts = await getAllAppointments();
          setAppointments(appts);
        }
      } catch (error) {
        console.error("Error fetching reports data:", error);
      }
    };
    fetchData();
  }, [appointments.length, setAppointments]);

  return (
    <div className="admin-reports-wrapper">
      <div className="mb-4 d-flex justify-content-between align-items-center">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">Booking History</h2>
          <p className="small text-muted mb-0">View all completed service records and photos.</p>
        </div>
      </div>

      <div className="report-table-card">
        <div className="report-table-header">
          <h3 className="chart-title">Completed Appointments</h3>
        </div>
        <div className="table-responsive">
          <table className="table report-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Date & Time</th>
                <th>Professional</th>
                <th>Services</th>
                <th>Amount</th>
                <th>Service Photo</th>
              </tr>
            </thead>
            <tbody>
              {appointments
                .filter(a => a.status?.toUpperCase() === 'COMPLETED')
                .map((app) => (
                  <tr key={app.id}>
                    <td>
                      <div>
                        <p className="fw-bold mb-0">{app.customerName}</p>
                        <p className="small text-muted mb-0">{app.phoneNumber}</p>
                      </div>
                    </td>
                    <td>
                      <div>
                        <p className="mb-0">{app.appointmentDate}</p>
                        <p className="small text-muted mb-0">{app.timeSlot}</p>
                      </div>
                    </td>
                    <td>{app.employee?.name || 'N/A'}</td>
                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        {app.services?.map((s, idx) => (
                          <span key={idx} className="badge bg-light text-dark border">
                            {s.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td><span className="fw-bold">₹{app.totalAmount}</span></td>
                    <td>
                      {app.servicePhoto ? (
                        <div 
                          className="service-photo-thumbnail cursor-pointer"
                          onClick={() => window.open(`http://localhost:8080${app.servicePhoto}`, '_blank')}
                        >
                          <img 
                            src={`http://localhost:8080${app.servicePhoto}`} 
                            alt="Service" 
                            style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #ddd' }}
                          />
                        </div>
                      ) : (
                        <span className="small text-muted italic">No photo</span>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          {appointments.filter(a => a.status?.toUpperCase() === 'COMPLETED').length === 0 && (
            <div className="text-center py-5">
              <p className="text-muted">No completed bookings found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
