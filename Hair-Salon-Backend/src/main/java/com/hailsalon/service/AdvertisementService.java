package com.hailsalon.service;

import com.hailsalon.dto.AdvertisementRequestDto;
import com.hailsalon.dto.AdvertisementResponseDto;
import com.hailsalon.entity.Advertisement;
import com.hailsalon.entity.AdType;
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
        return advertisementRepository.findActiveAndValidAdvertisements().stream()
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
        
        if (requestDto.getType() == AdType.IMAGE) {
            if (file != null && !file.isEmpty()) {
                String fileName = saveFile(file);
                advertisement.setMediaUrl("/uploads/advertisements/" + fileName);
            } else if (advertisement.getMediaUrl() == null || advertisement.getMediaUrl().isEmpty()) {
                throw new IllegalArgumentException("Image file is required for IMAGE type ads");
            }
        }
        
        Advertisement saved = advertisementRepository.save(advertisement);
        return mapToResponseDto(saved);
    }

    @Transactional
    public AdvertisementResponseDto updateAdvertisement(Long id, AdvertisementRequestDto requestDto, MultipartFile file) {
        Advertisement advertisement = advertisementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Advertisement not found"));
        updateFields(advertisement, requestDto);

        if (requestDto.getType() == AdType.IMAGE) {
            if (file != null && !file.isEmpty()) {
                String fileName = saveFile(file);
                advertisement.setMediaUrl("/uploads/advertisements/" + fileName);
            }
        }

        Advertisement saved = advertisementRepository.save(advertisement);
        return mapToResponseDto(saved);
    }

    private String saveFile(MultipartFile file) {
        try {
            String originalFileName = file.getOriginalFilename();
            if (originalFileName != null && originalFileName.split("\\.").length > 2) {
                throw new IllegalArgumentException("Invalid file name: double extensions are not allowed.");
            }
            
            String contentType = file.getContentType();
            if (contentType == null || (!contentType.equals("image/jpeg") && !contentType.equals("image/png") && !contentType.equals("image/webp"))) {
                throw new IllegalArgumentException("Invalid file type. Only JPG, PNG, and WEBP are allowed.");
            }
            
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

    @Transactional
    public AdvertisementResponseDto updateAdvertisementStatus(Long id, boolean isActive) {
        Advertisement advertisement = advertisementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Advertisement not found"));
        advertisement.setActive(isActive);
        Advertisement saved = advertisementRepository.save(advertisement);
        return mapToResponseDto(saved);
    }

    private void updateFields(Advertisement advertisement, AdvertisementRequestDto requestDto) {
        advertisement.setTitle(requestDto.getTitle());
        advertisement.setDescription(requestDto.getDescription());
        advertisement.setType(requestDto.getType());
        
        // Only set mediaUrl from DTO if it's not an IMAGE (since IMAGE relies on file upload)
        // Or if the DTO explicitly passes a mediaUrl that we want to keep.
        if (requestDto.getType() != AdType.IMAGE) {
            advertisement.setMediaUrl(requestDto.getMediaUrl());
        } else if (requestDto.getMediaUrl() != null && !requestDto.getMediaUrl().isEmpty()) {
             advertisement.setMediaUrl(requestDto.getMediaUrl());
        }
        
        advertisement.setExpiryDate(requestDto.getExpiryDate());
        advertisement.setActive(requestDto.isActive());
    }

    private AdvertisementResponseDto mapToResponseDto(Advertisement advertisement) {
        AdvertisementResponseDto dto = new AdvertisementResponseDto();
        dto.setId(advertisement.getId());
        dto.setTitle(advertisement.getTitle());
        dto.setDescription(advertisement.getDescription());
        dto.setType(advertisement.getType());
        dto.setMediaUrl(advertisement.getMediaUrl());
        dto.setExpiryDate(advertisement.getExpiryDate());
        dto.setActive(advertisement.isActive());
        dto.setCreatedAt(advertisement.getCreatedAt());
        dto.setUpdatedAt(advertisement.getUpdatedAt());
        return dto;
    }
}
