package com.hailsalon.repository;

import com.hailsalon.entity.AppointmentService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AppointmentServiceRepository extends JpaRepository<AppointmentService, Long> {
    List<AppointmentService> findByAppointmentId(Long appointmentId);
    List<AppointmentService> findByAppointmentIdIn(List<Long> appointmentIds);
}
