package com.hailsalon.service;

import com.hailsalon.dto.AdvertisementRequestDto;
import com.hailsalon.dto.AdvertisementResponseDto;
import com.hailsalon.entity.Advertisement;
import com.hailsalon.repository.AdvertisementRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AdvertisementService {

    private final AdvertisementRepository advertisementRepository;
    private final String uploadDir = "uploads/advertisements/";

    public AdvertisementService(AdvertisementRepository advertisementRepository) {
        this.advertisementRepository = advertisementRepository;
        try {
            Files.createDirectories(Paths.get(uploadDir));
        } catch (IOException e) {
            throw new RuntimeException("Could not initialize storage", e);
        }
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
    public AdvertisementResponseDto createAdvertisement(AdvertisementRequestDto requestDto, MultipartFile file) {
        Advertisement advertisement = new Advertisement();
        updateFields(advertisement, requestDto);
        
        if (file != null && !file.isEmpty()) {
            String fileName = saveFile(file);
            advertisement.setImageUrl("/uploads/advertisements/" + fileName);
        }
        
        Advertisement saved = advertisementRepository.save(advertisement);
        return mapToResponseDto(saved);
    }

    @Transactional
    public AdvertisementResponseDto updateAdvertisement(Long id, AdvertisementRequestDto requestDto, MultipartFile file) {
        Advertisement advertisement = advertisementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Advertisement not found"));
        updateFields(advertisement, requestDto);

        if (file != null && !file.isEmpty()) {
            String fileName = saveFile(file);
            advertisement.setImageUrl("/uploads/advertisements/" + fileName);
        }

        Advertisement saved = advertisementRepository.save(advertisement);
        return mapToResponseDto(saved);
    }

    private String saveFile(MultipartFile file) {
        try {
            String originalFileName = file.getOriginalFilename();
            String sanitizedFileName = originalFileName != null ? originalFileName.replaceAll("[^a-zA-Z0-9.-]", "_") : "unnamed";
            String fileName = UUID.randomUUID().toString() + "_" + sanitizedFileName;
            Path path = Paths.get(uploadDir + fileName);
            Files.copy(file.getInputStream(), path);
            return fileName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file", e);
        }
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
        // Do not update imageUrl here if it's null in requestDto, 
        // as it might be managed separately or already set via file upload
        if (requestDto.getImageUrl() != null) {
            advertisement.setImageUrl(requestDto.getImageUrl());
        }
        advertisement.setActive(requestDto.isActive());
    }

    private AdvertisementResponseDto mapToResponseDto(Advertisement advertisement) {
        AdvertisementResponseDto dto = new AdvertisementResponseDto();
        dto.setId(advertisement.getId());
        dto.setTitle(advertisement.getTitle());
        dto.setDescription(advertisement.getDescription());
        dto.setImageUrl(advertisement.getImageUrl());
        dto.setActive(advertisement.isActive());
        dto.setCreatedAt(advertisement.getCreatedAt());
        dto.setUpdatedAt(advertisement.getUpdatedAt());
        return dto;
    }
}
