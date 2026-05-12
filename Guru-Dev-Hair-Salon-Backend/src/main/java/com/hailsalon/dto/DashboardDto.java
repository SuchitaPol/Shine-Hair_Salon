package com.hailsalon.dto;

import java.util.List;

public class DashboardDto {
    private long todayAppointments;
    private long totalBookings;
    private double totalCollection;
    private long activeAdsCount;
    private List<DailyBookingTrendDto> bookingTrend;
    private List<AppointmentResponseDto> todaysSchedule;

    public DashboardDto() {
    }

    public long getTodayAppointments() {
        return todayAppointments;
    }

    public void setTodayAppointments(long todayAppointments) {
        this.todayAppointments = todayAppointments;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public void setTotalBookings(long totalBookings) {
        this.totalBookings = totalBookings;
    }

    public double getTotalCollection() {
        return totalCollection;
    }

    public void setTotalCollection(double totalCollection) {
        this.totalCollection = totalCollection;
    }

    public long getActiveAdsCount() {
        return activeAdsCount;
    }

    public void setActiveAdsCount(long activeAdsCount) {
        this.activeAdsCount = activeAdsCount;
    }

    public List<DailyBookingTrendDto> getBookingTrend() {
        return bookingTrend;
    }

    public void setBookingTrend(List<DailyBookingTrendDto> bookingTrend) {
        this.bookingTrend = bookingTrend;
    }

    public List<AppointmentResponseDto> getTodaysSchedule() {
        return todaysSchedule;
    }

    public void setTodaysSchedule(List<AppointmentResponseDto> todaysSchedule) {
        this.todaysSchedule = todaysSchedule;
    }
}
