package com.hailsalon.service;

import com.hailsalon.dto.AppointmentRequestDto;
import com.hailsalon.dto.AppointmentResponseDto;
import com.hailsalon.dto.RescheduleRequestDto;
import com.hailsalon.dto.SalonServiceResponseDto;
import com.hailsalon.dto.SlotDto;
import com.hailsalon.entity.Appointment;
import com.hailsalon.entity.AppointmentStatus;
import com.hailsalon.entity.SalonService;
import com.hailsalon.repository.AppointmentRepository;
import com.hailsalon.repository.AppointmentServiceRepository;
import com.hailsalon.repository.SalonServiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AppointmentService {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private AppointmentServiceRepository appointmentServiceRepository;

    @Autowired
    private SalonServiceRepository salonServiceRepository;

    @Autowired
    private com.hailsalon.repository.EmployeeRepository employeeRepository;
    @Autowired
    private ScheduleService scheduleService;

    @Transactional
    public AppointmentResponseDto createAppointment(AppointmentRequestDto requestDto) {
        if (requestDto.getServiceIds() == null || requestDto.getServiceIds().isEmpty()) {
            throw new RuntimeException("At least one service ID is required");
        }

        // Verify all services exist first
        List<SalonService> allServices = salonServiceRepository.findAllById(requestDto.getServiceIds());
        if (allServices.size() != requestDto.getServiceIds().size()) {
             throw new RuntimeException("One or more services not found");
        }

        // Determine if any selected service is a "Groom" service
        boolean hasGroomService = allServices.stream()
                .anyMatch(s -> s.getName().toLowerCase().contains("groom"));

        // Validate appointment date based on branch and service type
        validateAppointmentDate(requestDto.getAppointmentDate(), requestDto.getBranch(), hasGroomService);

        // Validate time slot is not in the past (for today's bookings)
        if (requestDto.getAppointmentDate().equals(java.time.LocalDate.now())) {
            try {
                java.time.format.DateTimeFormatter slotFmt = java.time.format.DateTimeFormatter.ofPattern("hh:mm a", java.util.Locale.ENGLISH);
                java.time.LocalTime slotTime = java.time.LocalTime.parse(requestDto.getTimeSlot(), slotFmt);
                if (slotTime.isBefore(java.time.LocalTime.now().plusMinutes(30))) {
                    throw new RuntimeException("Cannot book a time slot that has already passed");
                }
            } catch (java.time.format.DateTimeParseException e) {
                // skip parsing errors for non-standard slot formats
            }
        }

        // Validate that the selected time slot is available
        List<SlotDto> availableSlots = scheduleService.getAvailableSlots(requestDto.getBranch(), requestDto.getAppointmentDate());
        boolean isSlotAvailable = availableSlots.stream()
                .anyMatch(slot -> slot.getTime().equals(requestDto.getTimeSlot()) && slot.isAvailable());
        if (!isSlotAvailable) {
            throw new RuntimeException("The selected time slot is not available. Please choose another slot.");
        }

        // Prevent duplicate bookings: same phone number, same date, same time slot
        List<Appointment> existingAppointments = appointmentRepository.findByBranchAndAppointmentDate(
                requestDto.getBranch(), requestDto.getAppointmentDate());
        boolean isDuplicate = existingAppointments.stream()
                .anyMatch(app -> app.getPhoneNumber().equals(requestDto.getPhoneNumber())
                        && app.getTimeSlot().equals(requestDto.getTimeSlot())
                        && (app.getStatus() == AppointmentStatus.PENDING || app.getStatus() == AppointmentStatus.CONFIRMED));
        if (isDuplicate) {
            throw new RuntimeException("You already have a booking at this date and time. Please choose a different slot.");
        }

        Appointment appointment = new Appointment();
        appointment.setCustomerName(requestDto.getCustomerName());
        appointment.setPhoneNumber(requestDto.getPhoneNumber());
        appointment.setBranch(requestDto.getBranch());
        appointment.setAppointmentDate(requestDto.getAppointmentDate());
        appointment.setTimeSlot(requestDto.getTimeSlot());
        appointment.setStatus(AppointmentStatus.PENDING);
        appointment.setTotalAmount(requestDto.getTotalAmount());
        appointment.setAmountPaid(requestDto.getAmountPaid());
        
        if (requestDto.getEmployeeId() != null) {
            com.hailsalon.entity.Employee employee = employeeRepository.findById(requestDto.getEmployeeId())
                    .orElseThrow(() -> new RuntimeException("Employee not found"));

            // Validate that the employee can perform all selected services
            java.util.Set<Long> employeeSkillIds = employee.getServices().stream()
                    .map(com.hailsalon.entity.SalonService::getId)
                    .collect(java.util.stream.Collectors.toSet());

            if (!employeeSkillIds.containsAll(requestDto.getServiceIds())) {
                throw new RuntimeException("Selected stylist cannot perform all the chosen services");
            }

            appointment.setEmployee(employee);
        }

        Appointment savedAppointment = appointmentRepository.save(appointment);

        for (Long serviceId : requestDto.getServiceIds()) {
            com.hailsalon.entity.AppointmentService mapping = new com.hailsalon.entity.AppointmentService(savedAppointment.getId(), serviceId);
            appointmentServiceRepository.save(mapping);
        }

        AppointmentResponseDto response = createBaseDto(savedAppointment);
        response.setServices(allServices.stream()
                .map(s -> new com.hailsalon.dto.SalonServiceResponseDto(
                        s.getId(), s.getName(), s.getPrice(), s.getDuration(),
                        s.getBranch(), s.getCreatedAt(), s.getUpdatedAt()))
                .collect(Collectors.toList()));
        
        return response;
    }

    private void validateTimeSlot(String timeSlot, String branch) {
        if (timeSlot == null || timeSlot.isEmpty()) {
            throw new RuntimeException("Time slot is required");
        }

        // Example slots: "09:00 AM", "05:30 PM"
        String upperSlot = timeSlot.toUpperCase();
        boolean isAM = upperSlot.contains("AM");
        boolean isPM = upperSlot.contains("PM");
        
        // Extract hour (handling 09:00 AM -> 9, 12:00 PM -> 12, 05:00 PM -> 5)
        int hour = Integer.parseInt(upperSlot.split(":")[0].trim());

        if ("Men".equalsIgnoreCase(branch)) {
            // Men's: 9 AM - 12 PM (Morning) and 5 PM - 8 PM (Evening)
            // 9, 10, 11 AM are valid. 12 PM is the start of afternoon (usually excluded or inclusive). 
            // 5, 6, 7 PM are valid.
            boolean validMorning = isAM && (hour >= 9 && hour < 12);
            boolean validEvening = isPM && (hour >= 5 && hour < 8);
            
            // Special case for 12:00 PM (often considered the end of morning session)
            // If the user meant UP TO 12:00 PM, then 11:30 is the last slot.
            
            if (!validMorning && !validEvening) {
                throw new RuntimeException("Man Saloon bookings are only allowed between 9:00 AM - 12:00 PM and 5:00 PM - 8:00 PM");
            }
        } else if ("Women".equalsIgnoreCase(branch)) {
            // Women's: 1 PM - 4 PM
            boolean validAfternoon = isPM && (hour >= 1 && hour < 4);
            if (!validAfternoon) {
                throw new RuntimeException("Women Saloon bookings are only allowed between 1:00 PM - 4:00 PM");
            }
        }
    }

    private void validateAppointmentDate(java.time.LocalDate appointmentDate, String branch, boolean hasGroomService) {
        java.time.LocalDate today = java.time.LocalDate.now();
        if (appointmentDate.isBefore(today)) {
            throw new RuntimeException("Appointment date cannot be in the past");
        }

        if ("Men".equalsIgnoreCase(branch)) {
            // If it's a Groom service under Men's branch, allow 3 months
            if (hasGroomService) {
                java.time.LocalDate maxDate = today.plusMonths(3);
                if (appointmentDate.isAfter(maxDate)) {
                    throw new RuntimeException("Groom service bookings are allowed up to 3 months in advance");
                }
            } else {
                java.time.LocalDate maxDate = today.plusDays(7);
                if (appointmentDate.isAfter(maxDate)) {
                    throw new RuntimeException("Man saloon bookings are only allowed up to 7 days in advance");
                }
            }
        } else if ("Women".equalsIgnoreCase(branch)) {
            java.time.LocalDate maxDate = today.plusMonths(3);
            if (appointmentDate.isAfter(maxDate)) {
                throw new RuntimeException("Women saloon bookings are allowed up to 3 months in advance");
            }
        }
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponseDto> getAllAppointments() {
        List<Appointment> appointments = appointmentRepository.findAllByOrderByAppointmentDateDescCreatedAtDesc();
        List<SalonService> allServices = salonServiceRepository.findAll();
        List<com.hailsalon.entity.AppointmentService> allMappings = appointmentServiceRepository.findAll();
        
        Map<Long, SalonService> serviceMap = allServices.stream()
                .collect(Collectors.toMap(SalonService::getId, s -> s, (s1, s2) -> s1));

        Map<Long, List<Long>> appointmentServicesMap = allMappings.stream()
                .collect(Collectors.groupingBy(
                        com.hailsalon.entity.AppointmentService::getAppointmentId,
                        Collectors.mapping(com.hailsalon.entity.AppointmentService::getServiceId, Collectors.toList())
                ));

        return appointments.stream().map(appt -> {
            AppointmentResponseDto dto = createBaseDto(appt);
            List<Long> serviceIds = appointmentServicesMap.getOrDefault(appt.getId(), new ArrayList<>());
            for (Long sId : serviceIds) {
                SalonService s = serviceMap.get(sId);
                if (s != null) {
                    dto.getServices().add(new SalonServiceResponseDto(
                            s.getId(), s.getName(), s.getPrice(), s.getDuration(),
                            s.getBranch(), s.getCreatedAt(), s.getUpdatedAt()));
                }
            }
            return dto;
        }).collect(Collectors.toList());
    }

    @Transactional
    public AppointmentResponseDto updateStatus(Long id, AppointmentStatus status) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        
        appointment.setStatus(status);
        Appointment savedAppointment = appointmentRepository.save(appointment);

        return mapToResponseDto(savedAppointment);
    }

    public List<AppointmentResponseDto> getAppointmentsByPhoneNumber(String phoneNumber) {
        List<Appointment> appointments = appointmentRepository.findByPhoneNumberOrderByAppointmentDateDescCreatedAtDesc(phoneNumber);
        return appointments.stream().map(this::mapToResponseDto).collect(Collectors.toList());
    }

    @Transactional
    public AppointmentResponseDto rescheduleAppointment(Long id, RescheduleRequestDto request) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));

        if (appointment.getStatus() == AppointmentStatus.REJECTED || appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new RuntimeException("Cannot reschedule a rejected or cancelled appointment");
        }

        // Validate new date (checks for past dates and groom service rules)
        List<com.hailsalon.entity.AppointmentService> mappings = appointmentServiceRepository.findByAppointmentId(appointment.getId());
        boolean hasGroomService = false;
        for (com.hailsalon.entity.AppointmentService mapping : mappings) {
            SalonService s = salonServiceRepository.findById(mapping.getServiceId()).orElse(null);
            if (s != null && s.getName().toLowerCase().contains("groom")) {
                hasGroomService = true;
                break;
            }
        }
        validateAppointmentDate(request.getNewDate(), appointment.getBranch(), hasGroomService);

        // Validate new time slot using ScheduleService
        List<SlotDto> availableSlots = scheduleService.getAvailableSlots(appointment.getBranch(), request.getNewDate());
        boolean isSlotAvailable = availableSlots.stream()
                .anyMatch(slot -> slot.getTime().equals(request.getNewTimeSlot()) && slot.isAvailable());

        if (!isSlotAvailable) {
            throw new RuntimeException("The selected time slot is not available");
        }

        appointment.setAppointmentDate(request.getNewDate());
        appointment.setTimeSlot(request.getNewTimeSlot());
        appointment.setStatus(AppointmentStatus.PENDING); // Revert to pending for review

        Appointment savedAppointment = appointmentRepository.save(appointment);
        return mapToResponseDto(savedAppointment);
    }

    private AppointmentResponseDto createBaseDto(Appointment appointment) {
        AppointmentResponseDto dto = new AppointmentResponseDto();
        dto.setId(appointment.getId());
        dto.setCustomerName(appointment.getCustomerName());
        dto.setPhoneNumber(appointment.getPhoneNumber());
        dto.setBranch(appointment.getBranch());
        dto.setAppointmentDate(appointment.getAppointmentDate());
        dto.setTimeSlot(appointment.getTimeSlot());
        dto.setStatus(appointment.getStatus());
        dto.setTotalAmount(appointment.getTotalAmount());
        dto.setAmountPaid(appointment.getAmountPaid());
        
        if (appointment.getEmployee() != null) {
            com.hailsalon.entity.Employee emp = appointment.getEmployee();
            dto.setEmployeeId(emp.getId());
            
            com.hailsalon.dto.EmployeeResponseDto empDto = new com.hailsalon.dto.EmployeeResponseDto();
            empDto.setId(emp.getId());
            empDto.setName(emp.getName());
            empDto.setRole(emp.getRole());
            empDto.setSkills(emp.getSkills());
            empDto.setAvailability(emp.getAvailability());
            empDto.setBranch(emp.getBranch());
            dto.setEmployee(empDto);
        }
        
        dto.setCreatedAt(appointment.getCreatedAt());
        dto.setUpdatedAt(appointment.getUpdatedAt());
        dto.setServices(new ArrayList<>());
        return dto;
    }

    @Transactional(readOnly = true)
    private AppointmentResponseDto mapToResponseDto(Appointment appointment) {
        AppointmentResponseDto dto = createBaseDto(appointment);
        List<com.hailsalon.entity.AppointmentService> mappings = appointmentServiceRepository.findByAppointmentId(appointment.getId());
        for (com.hailsalon.entity.AppointmentService mapping : mappings) {
            salonServiceRepository.findById(mapping.getServiceId()).ifPresent(s -> {
                dto.getServices().add(new SalonServiceResponseDto(
                        s.getId(), s.getName(), s.getPrice(), s.getDuration(),
                        s.getBranch(), s.getCreatedAt(), s.getUpdatedAt()));
            });
        }
        return dto;
    }
}
