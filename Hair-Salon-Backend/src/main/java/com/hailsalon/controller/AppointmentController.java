package com.hailsalon.controller;

import com.hailsalon.dto.AppointmentRequestDto;
import com.hailsalon.dto.AppointmentResponseDto;
import com.hailsalon.dto.RescheduleRequestDto;
import com.hailsalon.entity.AppointmentStatus;
import com.hailsalon.service.AppointmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.repository.query.Param;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    @Autowired
    private AppointmentService appointmentService;

    @PostMapping
    public ResponseEntity<AppointmentResponseDto> createAppointment(@RequestBody AppointmentRequestDto requestDto) {
        return ResponseEntity.ok(appointmentService.createAppointment(requestDto));
    }

    @GetMapping("/check-discount")
    public ResponseEntity<java.util.Map<String, Boolean>> checkDiscountEligibility(@RequestParam String phone) {
        boolean eligible = appointmentService.checkDiscountEligibility(phone);
        java.util.Map<String, Boolean> response = new java.util.HashMap<>();
        response.put("eligible", eligible);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/payment-proof")
    public ResponseEntity<AppointmentResponseDto> uploadPaymentProof(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(appointmentService.uploadPaymentProof(id, file));
    }

    @GetMapping
    public ResponseEntity<List<AppointmentResponseDto>> getAllAppointments() {
        return ResponseEntity.ok(appointmentService.getAllAppointments());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<AppointmentResponseDto> updateStatus(@PathVariable Long id, @RequestParam AppointmentStatus status) {
        return ResponseEntity.ok(appointmentService.updateStatus(id, status));
    }

    @PatchMapping("/{id}/start")
    public ResponseEntity<AppointmentResponseDto> startAppointment(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.startAppointment(id));
    }

    @PatchMapping(value = "/{id}/complete", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AppointmentResponseDto> completeAppointment(
            @PathVariable Long id,
            @RequestPart(value = "files", required = false) org.springframework.web.multipart.MultipartFile[] files) {
        return ResponseEntity.ok(appointmentService.completeAppointment(id, files));
    }

    @GetMapping("/phone/{phoneNumber}")
    public ResponseEntity<List<AppointmentResponseDto>> getAppointmentsByPhone(
            @PathVariable String phoneNumber,
            @RequestParam(defaultValue = "false") boolean includeAwaitingPayment) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByPhoneNumber(phoneNumber, includeAwaitingPayment));
    }

    @GetMapping("/gallery")
    public ResponseEntity<List<String>> getGalleryPhotos() {
        return ResponseEntity.ok(appointmentService.getGalleryPhotos());
    }

    @PatchMapping("/{id}/reschedule")
    public ResponseEntity<AppointmentResponseDto> rescheduleAppointment(
            @PathVariable Long id, 
            @Valid @RequestBody RescheduleRequestDto requestDto) {
        return ResponseEntity.ok(appointmentService.rescheduleAppointment(id, requestDto));
    }
}
