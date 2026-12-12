package com.hailsalon.repository;

import com.hailsalon.entity.SalonService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SalonServiceRepository extends JpaRepository<SalonService, Long> {
    
    // Custom query method to find services by branch (e.g., "MEN", "WOMEN", "BOTH")
    List<SalonService> findByBranch(String branch);
}
