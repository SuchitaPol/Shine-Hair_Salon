package com.hailsalon.repository;

import com.hailsalon.entity.OverrideShift;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface OverrideShiftRepository extends JpaRepository<OverrideShift, Long> {
    List<OverrideShift> findByDateOverrideId(Long dateOverrideId);

    @Modifying
    @Transactional
    @Query("DELETE FROM OverrideShift os WHERE os.dateOverrideId = :dateOverrideId")
    void deleteByDateOverrideId(@Param("dateOverrideId") Long dateOverrideId);
}
