package com.hailsalon.dto;

public class DailyBookingTrendDto {
    private String name; // e.g., "MMM dd"
    private long bookings;

    public DailyBookingTrendDto() {
    }

    public DailyBookingTrendDto(String name, long bookings) {
        this.name = name;
        this.bookings = bookings;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public long getBookings() {
        return bookings;
    }

    public void setBookings(long bookings) {
        this.bookings = bookings;
    }
}
