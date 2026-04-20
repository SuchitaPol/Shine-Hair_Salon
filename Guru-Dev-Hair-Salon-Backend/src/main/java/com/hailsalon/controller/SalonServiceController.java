package com.hailsalon.controller;

import com.hailsalon.dto.SalonServiceRequestDto;
import com.hailsalon.dto.SalonServiceResponseDto;
import com.hailsalon.service.SalonServiceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/services")
public class SalonServiceController {

    private final SalonServiceService salonServiceService;

    public SalonServiceController(SalonServiceService salonServiceService) {
        this.salonServiceService = salonServiceService;
    }

    // GET /api/services — Get all services
    @GetMapping
    public ResponseEntity<List<SalonServiceResponseDto>> getAllServices() {
        List<SalonServiceResponseDto> services = salonServiceService.getAllServices();
        return ResponseEntity.ok(services);
    }

    // GET /api/services/{id} — Get service by ID
    @GetMapping("/{id}")
    public ResponseEntity<SalonServiceResponseDto> getServiceById(@PathVariable Long id) {
        SalonServiceResponseDto service = salonServiceService.getServiceById(id);
        return ResponseEntity.ok(service);
    }

    // POST /api/services — Create a new service
    @PostMapping
    public ResponseEntity<SalonServiceResponseDto> createService(
            @Valid @RequestBody SalonServiceRequestDto requestDto) {
        SalonServiceResponseDto createdService = salonServiceService.createService(requestDto);
        return new ResponseEntity<>(createdService, HttpStatus.CREATED);
    }

    // PUT /api/services/{id} — Update an existing service
    @PutMapping("/{id}")
    public ResponseEntity<SalonServiceResponseDto> updateService(
            @PathVariable Long id,
            @Valid @RequestBody SalonServiceRequestDto requestDto) {
        SalonServiceResponseDto updatedService = salonServiceService.updateService(id, requestDto);
        return ResponseEntity.ok(updatedService);
    }

    // DELETE /api/services/{id} — Soft delete a service
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteService(@PathVariable Long id) {
        salonServiceService.deleteService(id);
        return ResponseEntity.noContent().build();
    }
}
