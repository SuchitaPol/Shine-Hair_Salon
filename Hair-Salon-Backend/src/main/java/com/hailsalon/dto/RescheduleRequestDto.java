package com.hailsalon.dto;

import java.time.LocalDate;

public class RescheduleRequestDto {
    private LocalDate newDate;
    private String newTimeSlot;

    public RescheduleRequestDto() {
    }

    public RescheduleRequestDto(LocalDate newDate, String newTimeSlot) {
        this.newDate = newDate;
        this.newTimeSlot = newTimeSlot;
    }

    public LocalDate getNewDate() {
        return newDate;
    }

    public void setNewDate(LocalDate newDate) {
        this.newDate = newDate;
    }

    public String getNewTimeSlot() {
        return newTimeSlot;
    }

    public void setNewTimeSlot(String newTimeSlot) {
        this.newTimeSlot = newTimeSlot;
    }
}
