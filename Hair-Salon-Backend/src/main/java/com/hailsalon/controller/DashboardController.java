package com.hailsalon.controller;

import com.hailsalon.dto.DashboardDto;
import com.hailsalon.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/dashboard")
public class DashboardController {

    @Autowired
    private DashboardService dashboardService;

    @GetMapping
    public ResponseEntity<DashboardDto> getDashboardData() {
        System.out.println("Fetching dashboard data...");
        DashboardDto data = dashboardService.getDashboardData();
        System.out.println("Dashboard data fetched: Today Appts = " + data.getTodayAppointments());
        return ResponseEntity.ok(data);
    }
}
