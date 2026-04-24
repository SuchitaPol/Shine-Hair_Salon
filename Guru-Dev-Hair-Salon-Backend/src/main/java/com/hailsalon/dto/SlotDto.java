package com.hailsalon.dto;

public class SlotDto {
    private String time;
    private boolean available;
    private String shiftName;

    public SlotDto() {
    }

    public SlotDto(String time, boolean available) {
        this.time = time;
        this.available = available;
    }

    public SlotDto(String time, boolean available, String shiftName) {
        this.time = time;
        this.available = available;
        this.shiftName = shiftName;
    }

    public String getTime() {
        return time;
    }

    public void setTime(String time) {
        this.time = time;
    }

    public boolean isAvailable() {
        return available;
    }

    public void setAvailable(boolean available) {
        this.available = available;
    }

    public String getShiftName() {
        return shiftName;
    }

    public void setShiftName(String shiftName) {
        this.shiftName = shiftName;
    }
}
