package com.hailsalon.repository;

import com.hailsalon.entity.Appointment;
import com.hailsalon.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findAllByOrderByAppointmentDateDescCreatedAtDesc();

    List<Appointment> findByStatusNotOrderByAppointmentDateDescCreatedAtDesc(com.hailsalon.entity.AppointmentStatus status);
    
    List<Appointment> findByBranchAndAppointmentDate(String branch, java.time.LocalDate appointmentDate);
    
    List<Appointment> findByPhoneNumberOrderByAppointmentDateDescCreatedAtDesc(String phoneNumber);

    List<Appointment> findByStatus(AppointmentStatus status);

    @Query("SELECT COUNT(DISTINCT a.phoneNumber) FROM Appointment a WHERE a.isFirstUserDiscountApplied = true")
    long countDistinctDiscountedUsers();
}
