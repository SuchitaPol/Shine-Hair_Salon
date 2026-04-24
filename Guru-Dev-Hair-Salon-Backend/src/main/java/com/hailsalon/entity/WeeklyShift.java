package com.hailsalon.entity;

import jakarta.persistence.*;
import java.time.LocalTime;

@Entity
@Table(name = "weekly_shifts")
public class WeeklyShift {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "weekly_schedule_id", nullable = false)
    private Long weeklyScheduleId;

    @Column(name = "shift_name")
    private String shiftName;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    public WeeklyShift() {
    }

    public WeeklyShift(String shiftName, LocalTime startTime, LocalTime endTime) {
        this.shiftName = shiftName;
        this.startTime = startTime;
        this.endTime = endTime;
    }

    public WeeklyShift withScheduleId(Long weeklyScheduleId) {
        this.weeklyScheduleId = weeklyScheduleId;
        return this;
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getWeeklyScheduleId() {
        return weeklyScheduleId;
    }

    public void setWeeklyScheduleId(Long weeklyScheduleId) {
        this.weeklyScheduleId = weeklyScheduleId;
    }

    public String getShiftName() {
        return shiftName;
    }

    public void setShiftName(String shiftName) {
        this.shiftName = shiftName;
    }

    public LocalTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalTime startTime) {
        this.startTime = startTime;
    }

    public LocalTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalTime endTime) {
        this.endTime = endTime;
    }
}
