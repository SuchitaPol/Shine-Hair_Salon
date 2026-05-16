package com.hailsalon.controller;

import com.hailsalon.dto.DateOverrideDto;
import com.hailsalon.dto.ShiftDto;
import com.hailsalon.dto.SlotDto;
import com.hailsalon.dto.WeeklyScheduleDto;
import com.hailsalon.service.ScheduleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/schedules")
public class ScheduleController {

    @Autowired
    private ScheduleService scheduleService;

    // ─── Customer endpoint ────────────────────────────────────────────

    @GetMapping("/slots")
    public ResponseEntity<List<SlotDto>> getAvailableSlots(
            @RequestParam String branch,
            @RequestParam String date) {
        LocalDate localDate = LocalDate.parse(date);
        List<SlotDto> slots = scheduleService.getAvailableSlots(branch, localDate);
        return ResponseEntity.ok(slots);
    }

    @GetMapping("/public/regular")
    public ResponseEntity<java.util.Map<String, List<ShiftDto>>> getPublicRegularHours() {
        return ResponseEntity.ok(scheduleService.getPublicRegularHours());
    }

    // ─── Weekly Schedule (Admin) ──────────────────────────────────────

    @GetMapping("/regular")
    public ResponseEntity<List<WeeklyScheduleDto>> getAllRegularSchedules() {
        return ResponseEntity.ok(scheduleService.getAllWeeklySchedules());
    }

    @GetMapping("/regular/{branch}")
    public ResponseEntity<List<WeeklyScheduleDto>> getRegularSchedulesByBranch(@PathVariable String branch) {
        return ResponseEntity.ok(scheduleService.getWeeklySchedulesByBranch(branch));
    }

    @PutMapping("/regular/{branch}")
    public ResponseEntity<Void> updateRegularSchedule(@PathVariable String branch, @RequestBody List<ShiftDto> shifts) {
        scheduleService.updateWeeklyShiftsForBranch(branch, shifts);
        return ResponseEntity.ok().build();
    }

    // ─── Date Overrides (Admin) ───────────────────────────────────────

    @GetMapping("/overrides")
    public ResponseEntity<List<DateOverrideDto>> getOverrides(@RequestParam(required = false) String fromDate) {
        LocalDate date = fromDate != null ? LocalDate.parse(fromDate) : LocalDate.now();
        return ResponseEntity.ok(scheduleService.getOverridesFromDate(date));
    }

    @PostMapping
    public ResponseEntity<DateOverrideDto> createOverride(@RequestBody DateOverrideDto overrideDto) {
        return ResponseEntity.ok(scheduleService.saveOverride(overrideDto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DateOverrideDto> updateOverride(@PathVariable Long id, @RequestBody DateOverrideDto overrideDto) {
        overrideDto.setId(id);
        return ResponseEntity.ok(scheduleService.saveOverride(overrideDto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOverride(@PathVariable Long id) {
        scheduleService.deleteOverride(id);
        return ResponseEntity.ok().build();
    }
}
