package com.hailsalon.service;

import com.hailsalon.dto.AdvertisementRequestDto;
import com.hailsalon.dto.AdvertisementResponseDto;
import com.hailsalon.entity.Advertisement;
import com.hailsalon.repository.AdvertisementRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdvertisementService {

    private final AdvertisementRepository advertisementRepository;

    public AdvertisementService(AdvertisementRepository advertisementRepository) {
        this.advertisementRepository = advertisementRepository;
    }

    public List<AdvertisementResponseDto> getAllAdvertisements() {
        return advertisementRepository.findAll().stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    public List<AdvertisementResponseDto> getActiveAdvertisements() {
        return advertisementRepository.findByActiveTrue().stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    public AdvertisementResponseDto getAdvertisementById(Long id) {
        Advertisement advertisement = advertisementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Advertisement not found"));
        return mapToResponseDto(advertisement);
    }

    @Transactional
    public AdvertisementResponseDto createAdvertisement(AdvertisementRequestDto requestDto) {
        Advertisement advertisement = new Advertisement();
        updateFields(advertisement, requestDto);
        Advertisement saved = advertisementRepository.save(advertisement);
        return mapToResponseDto(saved);
    }

    @Transactional
    public AdvertisementResponseDto updateAdvertisement(Long id, AdvertisementRequestDto requestDto) {
        Advertisement advertisement = advertisementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Advertisement not found"));
        updateFields(advertisement, requestDto);
        Advertisement saved = advertisementRepository.save(advertisement);
        return mapToResponseDto(saved);
    }

    @Transactional
    public void deleteAdvertisement(Long id) {
        if (!advertisementRepository.existsById(id)) {
            throw new RuntimeException("Advertisement not found");
        }
        advertisementRepository.deleteById(id);
    }

    private void updateFields(Advertisement advertisement, AdvertisementRequestDto requestDto) {
        advertisement.setTitle(requestDto.getTitle());
        advertisement.setDescription(requestDto.getDescription());
        advertisement.setActive(requestDto.isActive());
    }

    private AdvertisementResponseDto mapToResponseDto(Advertisement advertisement) {
        AdvertisementResponseDto dto = new AdvertisementResponseDto();
        dto.setId(advertisement.getId());
        dto.setTitle(advertisement.getTitle());
        dto.setDescription(advertisement.getDescription());
        dto.setActive(advertisement.isActive());
        dto.setCreatedAt(advertisement.getCreatedAt());
        dto.setUpdatedAt(advertisement.getUpdatedAt());
        return dto;
    }
}
