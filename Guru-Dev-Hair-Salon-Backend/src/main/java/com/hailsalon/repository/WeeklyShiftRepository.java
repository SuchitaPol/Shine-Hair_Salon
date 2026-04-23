package com.hailsalon.repository;

import com.hailsalon.entity.WeeklyShift;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface WeeklyShiftRepository extends JpaRepository<WeeklyShift, Long> {
    List<WeeklyShift> findByWeeklyScheduleId(Long weeklyScheduleId);

    @Modifying
    @Transactional
    @Query("DELETE FROM WeeklyShift ws WHERE ws.weeklyScheduleId = :weeklyScheduleId")
    void deleteByWeeklyScheduleId(@Param("weeklyScheduleId") Long weeklyScheduleId);
}
