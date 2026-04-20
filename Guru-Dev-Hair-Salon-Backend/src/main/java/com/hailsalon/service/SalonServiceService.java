package com.hailsalon.service;

import com.hailsalon.dto.SalonServiceRequestDto;
import com.hailsalon.dto.SalonServiceResponseDto;
import com.hailsalon.entity.SalonService;
import com.hailsalon.repository.SalonServiceRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SalonServiceService {

    private final SalonServiceRepository salonServiceRepository;

    public SalonServiceService(SalonServiceRepository salonServiceRepository) {
        this.salonServiceRepository = salonServiceRepository;
    }

    // Get all services
    public List<SalonServiceResponseDto> getAllServices() {
        return salonServiceRepository.findAll()
                .stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    // Get service by ID
    public SalonServiceResponseDto getServiceById(Long id) {
        SalonService service = salonServiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Service not found with id: " + id));
        return mapToResponseDto(service);
    }

    // Create a new service
    public SalonServiceResponseDto createService(SalonServiceRequestDto requestDto) {
        SalonService service = mapToEntity(requestDto);
        SalonService savedService = salonServiceRepository.save(service);
        return mapToResponseDto(savedService);
    }

    // Update an existing service
    public SalonServiceResponseDto updateService(Long id, SalonServiceRequestDto requestDto) {
        SalonService service = salonServiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Service not found with id: " + id));

        service.setName(requestDto.getName());
        service.setPrice(requestDto.getPrice());
        service.setDuration(requestDto.getDuration());
        service.setBranch(requestDto.getBranch());

        SalonService updatedService = salonServiceRepository.save(service);
        return mapToResponseDto(updatedService);
    }

    // Soft delete a service
    public void deleteService(Long id) {
        SalonService service = salonServiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Service not found with id: " + id));
        salonServiceRepository.delete(service);
    }

    // --- Private helper methods ---

    private SalonService mapToEntity(SalonServiceRequestDto dto) {
        SalonService service = new SalonService();
        service.setName(dto.getName());
        service.setPrice(dto.getPrice());
        service.setDuration(dto.getDuration());
        service.setBranch(dto.getBranch());
        return service;
    }

    private SalonServiceResponseDto mapToResponseDto(SalonService entity) {
        SalonServiceResponseDto dto = new SalonServiceResponseDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setPrice(entity.getPrice());
        dto.setDuration(entity.getDuration());
        dto.setBranch(entity.getBranch());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }
}
