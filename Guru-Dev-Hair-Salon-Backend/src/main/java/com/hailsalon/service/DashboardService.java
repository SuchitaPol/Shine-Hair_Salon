package com.hailsalon.service;

import com.hailsalon.dto.AppointmentResponseDto;
import com.hailsalon.dto.DailyBookingTrendDto;
import com.hailsalon.dto.DashboardDto;
import com.hailsalon.entity.AppointmentStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    @Autowired
    private AppointmentService appointmentService;

    @Autowired
    private com.hailsalon.repository.AdvertisementRepository advertisementRepository;

    public DashboardDto getDashboardData() {
        List<AppointmentResponseDto> allAppointments = appointmentService.getAllAppointments();
        LocalDate today = LocalDate.now();

        // 1. Today's Appointments Count (Status = CONFIRMED or PENDING or DELAYED or IN_PROGRESS)
        long todayAppointmentsCount = allAppointments.stream()
                .filter(app -> app.getAppointmentDate().equals(today) && 
                        (app.getStatus() == AppointmentStatus.CONFIRMED || 
                         app.getStatus() == AppointmentStatus.PENDING ||
                         app.getStatus() == AppointmentStatus.DELAYED ||
                         app.getStatus() == AppointmentStatus.IN_PROGRESS))
                .count();

        // 2. Today's Schedule (List of today's appointments)
        List<AppointmentResponseDto> todaysSchedule = allAppointments.stream()
                .filter(app -> app.getAppointmentDate().equals(today) && 
                        (app.getStatus() == AppointmentStatus.CONFIRMED || 
                         app.getStatus() == AppointmentStatus.PENDING ||
                         app.getStatus() == AppointmentStatus.DELAYED ||
                         app.getStatus() == AppointmentStatus.IN_PROGRESS))
                .collect(Collectors.toList());

        // 3. Total Bookings Count (Status = CONFIRMED or PENDING)
        long totalBookingsCount = allAppointments.stream()
                .filter(app -> app.getStatus() == AppointmentStatus.CONFIRMED || app.getStatus() == AppointmentStatus.PENDING)
                .count();

        // 4. Total Collection (Sum of amountPaid)
        double totalCollection = allAppointments.stream()
                .mapToDouble(app -> app.getAmountPaid() != null ? app.getAmountPaid() : 0.0)
                .sum();

        // 5. Active Ads Count
        long activeAdsCount = advertisementRepository.countByActiveTrue();

        // 6. Last 7 Days Booking Trend
        List<DailyBookingTrendDto> bookingTrend = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd");

        for (int i = 6; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            long count = allAppointments.stream()
                    .filter(app -> app.getAppointmentDate().equals(date) &&
                            (app.getStatus() == AppointmentStatus.CONFIRMED || app.getStatus() == AppointmentStatus.PENDING))
                    .count();
            bookingTrend.add(new DailyBookingTrendDto(date.format(formatter), count));
        }

        DashboardDto dashboardDto = new DashboardDto();
        dashboardDto.setTodayAppointments(todayAppointmentsCount);
        dashboardDto.setTotalBookings(totalBookingsCount);
        dashboardDto.setTotalCollection(totalCollection);
        dashboardDto.setActiveAdsCount(activeAdsCount);
        dashboardDto.setBookingTrend(bookingTrend);
        dashboardDto.setTodaysSchedule(todaysSchedule);

        return dashboardDto;
    }
}
