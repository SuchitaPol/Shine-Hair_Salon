package com.hailsalon.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "appointment_services")
public class AppointmentService {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "appointment_id", nullable = false)
    private Long appointmentId;

    @Column(name = "service_id", nullable = false)
    private Long serviceId;

    public AppointmentService() {
    }

    public AppointmentService(Long appointmentId, Long serviceId) {
        this.appointmentId = appointmentId;
        this.serviceId = serviceId;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getAppointmentId() {
        return appointmentId;
    }

    public void setAppointmentId(Long appointmentId) {
        this.appointmentId = appointmentId;
    }

    public Long getServiceId() {
        return serviceId;
    }

    public void setServiceId(Long serviceId) {
        this.serviceId = serviceId;
    }

    @Override
    public String toString() {
        return "AppointmentService{" +
                "id=" + id +
                ", appointmentId=" + appointmentId +
                ", serviceId=" + serviceId +
                '}';
    }
}
