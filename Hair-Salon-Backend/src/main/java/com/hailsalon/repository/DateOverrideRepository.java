package com.hailsalon.repository;

import com.hailsalon.entity.DateOverride;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface DateOverrideRepository extends JpaRepository<DateOverride, Long> {
    Optional<DateOverride> findByBranchIdAndOverrideDate(Long branchId, LocalDate overrideDate);
    List<DateOverride> findByOverrideDateGreaterThanEqual(LocalDate date);
}
