package com.hailsalon.service;

import com.hailsalon.entity.Advertisement;
import com.hailsalon.repository.AdvertisementRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AdvertisementDeactivationScheduler {

    private final AdvertisementRepository advertisementRepository;

    public AdvertisementDeactivationScheduler(AdvertisementRepository advertisementRepository) {
        this.advertisementRepository = advertisementRepository;
    }

    @Scheduled(cron = "0 * * * * *") // Run every minute
    @Transactional
    public void deactivateExpiredAdvertisements() {
        List<Advertisement> expiredAds = advertisementRepository.findActiveAndValidAdvertisements()
                .stream()
                .filter(ad -> ad.getExpiryDate() != null && ad.getExpiryDate().isBefore(LocalDateTime.now()))
                .toList();

        for (Advertisement ad : expiredAds) {
            ad.setActive(false);
            advertisementRepository.save(ad);
        }
        
        if (!expiredAds.isEmpty()) {
            System.out.println("Deactivated " + expiredAds.size() + " expired advertisements.");
        }
    }
}
