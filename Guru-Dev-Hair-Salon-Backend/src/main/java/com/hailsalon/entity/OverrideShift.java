package com.hailsalon.entity;

import jakarta.persistence.*;
import java.time.LocalTime;

@Entity
@Table(name = "override_shifts")
public class OverrideShift {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "date_override_id", nullable = false)
    private Long dateOverrideId;

    @Column(name = "shift_name")
    private String shiftName;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    public OverrideShift() {
    }

    public OverrideShift(String shiftName, LocalTime startTime, LocalTime endTime) {
        this.shiftName = shiftName;
        this.startTime = startTime;
        this.endTime = endTime;
    }

    public OverrideShift withOverrideId(Long dateOverrideId) {
        this.dateOverrideId = dateOverrideId;
        return this;
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getDateOverrideId() {
        return dateOverrideId;
    }

    public void setDateOverrideId(Long dateOverrideId) {
        this.dateOverrideId = dateOverrideId;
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
