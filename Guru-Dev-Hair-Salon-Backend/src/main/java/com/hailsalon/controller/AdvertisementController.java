package com.hailsalon.controller;

import com.hailsalon.dto.AdvertisementRequestDto;
import com.hailsalon.dto.AdvertisementResponseDto;
import com.hailsalon.service.AdvertisementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/advertisements")
public class AdvertisementController {

    private final AdvertisementService advertisementService;

    public AdvertisementController(AdvertisementService advertisementService) {
        this.advertisementService = advertisementService;
    }

    @GetMapping
    public ResponseEntity<List<AdvertisementResponseDto>> getAllAdvertisements() {
        return ResponseEntity.ok(advertisementService.getAllAdvertisements());
    }

    @GetMapping("/active")
    public ResponseEntity<List<AdvertisementResponseDto>> getActiveAdvertisements() {
        return ResponseEntity.ok(advertisementService.getActiveAdvertisements());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AdvertisementResponseDto> getAdvertisementById(@PathVariable Long id) {
        return ResponseEntity.ok(advertisementService.getAdvertisementById(id));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AdvertisementResponseDto> createAdvertisement(
            @RequestPart("advertisement") @Valid AdvertisementRequestDto requestDto,
            @RequestPart(value = "file", required = false) MultipartFile file) {
        return new ResponseEntity<>(advertisementService.createAdvertisement(requestDto, file), HttpStatus.CREATED);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AdvertisementResponseDto> updateAdvertisement(
            @PathVariable Long id,
            @RequestPart("advertisement") @Valid AdvertisementRequestDto requestDto,
            @RequestPart(value = "file", required = false) MultipartFile file) {
        return ResponseEntity.ok(advertisementService.updateAdvertisement(id, requestDto, file));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAdvertisement(@PathVariable Long id) {
        advertisementService.deleteAdvertisement(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<AdvertisementResponseDto> updateAdvertisementStatus(
            @PathVariable Long id,
            @RequestParam boolean isActive) {
        return ResponseEntity.ok(advertisementService.updateAdvertisementStatus(id, isActive));
    }
}
