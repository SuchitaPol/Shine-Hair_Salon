package com.hailsalon.repository;

import com.hailsalon.entity.Advertisement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AdvertisementRepository extends JpaRepository<Advertisement, Long> {
    @Query("SELECT a FROM Advertisement a WHERE a.active = true AND (a.expiryDate IS NULL OR a.expiryDate > CURRENT_TIMESTAMP)")
    List<Advertisement> findActiveAndValidAdvertisements();
    long countByActiveTrue();
}
