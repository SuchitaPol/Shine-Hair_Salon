package com.hailsalon.service;

import com.hailsalon.dto.DateOverrideDto;
import com.hailsalon.dto.ShiftDto;
import com.hailsalon.dto.SlotDto;
import com.hailsalon.dto.WeeklyScheduleDto;
import com.hailsalon.entity.*;
import com.hailsalon.repository.*;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ScheduleService {

    @Autowired
    private BranchRepository branchRepository;

    @Autowired
    private WeeklyScheduleRepository weeklyScheduleRepository;

    @Autowired
    private WeeklyShiftRepository weeklyShiftRepository;

    @Autowired
    private DateOverrideRepository dateOverrideRepository;

    @Autowired
    private OverrideShiftRepository overrideShiftRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private AppointmentServiceRepository appointmentServiceRepository;

    @Autowired
    private SalonServiceRepository salonServiceRepository;

    private final DateTimeFormatter slotFormatter = DateTimeFormatter.ofPattern("hh:mm a", Locale.ENGLISH);

    // ─── Initialization ───────────────────────────────────────────────

    @PostConstruct
    public void initDefaults() {
        // Seed branches
        Branch menBranch = branchRepository.findByName("Men")
                .orElseGet(() -> branchRepository.save(new Branch("Men")));
        Branch womenBranch = branchRepository.findByName("Women")
                .orElseGet(() -> branchRepository.save(new Branch("Women")));

        // Seed weekly schedules if none exist
        if (weeklyScheduleRepository.count() == 0) {
            for (int day = 1; day <= 7; day++) {
                // Men's requested timing: 9AM - 12PM, 4PM - 8PM
                WeeklySchedule menSchedule = new WeeklySchedule();
                menSchedule.setBranchId(menBranch.getId());
                menSchedule.setDayOfWeek(day);
                menSchedule.setIsClosed(false);
                menSchedule = weeklyScheduleRepository.save(menSchedule);

                weeklyShiftRepository.save(new WeeklyShift("Morning", LocalTime.of(9, 0), LocalTime.of(12, 0)).withScheduleId(menSchedule.getId()));
                weeklyShiftRepository.save(new WeeklyShift("Evening", LocalTime.of(16, 0), LocalTime.of(20, 0)).withScheduleId(menSchedule.getId()));

                // Women's requested timing: 1PM - 3PM
                WeeklySchedule womenSchedule = new WeeklySchedule();
                womenSchedule.setBranchId(womenBranch.getId());
                womenSchedule.setDayOfWeek(day);
                womenSchedule.setIsClosed(false);
                womenSchedule = weeklyScheduleRepository.save(womenSchedule);

                weeklyShiftRepository.save(new WeeklyShift("Afternoon", LocalTime.of(13, 0), LocalTime.of(15, 0)).withScheduleId(womenSchedule.getId()));
            }
        }
    }

    // ─── Branch Helpers ───────────────────────────────────────────────

    private Branch resolveBranch(String branchName) {
        return branchRepository.findByName(branchName)
                .orElseThrow(() -> new RuntimeException("Branch not found: " + branchName));
    }

    private String getBranchName(Long branchId) {
        return branchRepository.findById(branchId)
                .map(Branch::getName)
                .orElse("Unknown");
    }

    // ─── Weekly Schedule Operations ───────────────────────────────────

    public List<WeeklyScheduleDto> getAllWeeklySchedules() {
        return weeklyScheduleRepository.findAll()
                .stream().map(this::convertWeeklyToDto).collect(Collectors.toList());
    }

    public List<WeeklyScheduleDto> getWeeklySchedulesByBranch(String branchName) {
        Branch branch = resolveBranch(branchName);
        return weeklyScheduleRepository.findByBranchId(branch.getId())
                .stream().map(this::convertWeeklyToDto).collect(Collectors.toList());
    }

    @Transactional
    public void updateWeeklyShiftsForBranch(String branchName, List<ShiftDto> shifts) {
        Branch branch = resolveBranch(branchName);
        List<WeeklySchedule> schedules = weeklyScheduleRepository.findByBranchId(branch.getId());

        for (WeeklySchedule schedule : schedules) {
            weeklyShiftRepository.deleteByWeeklyScheduleId(schedule.getId());
            if (shifts != null) {
                int shiftCount = 1;
                for (ShiftDto shiftDto : shifts) {
                    String name = shiftDto.getShiftName() != null ? shiftDto.getShiftName() : "Shift " + shiftCount++;
                    WeeklyShift ws = new WeeklyShift(name, shiftDto.getStartTime(), shiftDto.getEndTime());
                    ws.setWeeklyScheduleId(schedule.getId());
                    weeklyShiftRepository.save(ws);
                }
            }
        }
    }

    // ─── Date Override Operations ─────────────────────────────────────

    public List<DateOverrideDto> getOverridesFromDate(LocalDate date) {
        return dateOverrideRepository.findByOverrideDateGreaterThanEqual(date)
                .stream().map(this::convertOverrideToDto).collect(Collectors.toList());
    }

    @Transactional
    public DateOverrideDto saveOverride(DateOverrideDto dto) {
        Branch branch = resolveBranch(dto.getBranchName());

        DateOverride override;
        if (dto.getId() != null) {
            override = dateOverrideRepository.findById(dto.getId())
                    .orElseThrow(() -> new RuntimeException("Date override not found"));
        } else {
            override = new DateOverride();
        }

        override.setBranchId(branch.getId());
        override.setOverrideDate(dto.getOverrideDate());
        override.setIsClosed(dto.getIsClosed() != null ? dto.getIsClosed() : false);
        override = dateOverrideRepository.save(override);

        // Clear existing override shifts
        overrideShiftRepository.deleteByDateOverrideId(override.getId());

        if (!override.getIsClosed() && dto.getShifts() != null) {
            int shiftCount = 1;
            for (ShiftDto shiftDto : dto.getShifts()) {
                String name = shiftDto.getShiftName() != null ? shiftDto.getShiftName() : "Shift " + shiftCount++;
                OverrideShift os = new OverrideShift(name, shiftDto.getStartTime(), shiftDto.getEndTime());
                os.setDateOverrideId(override.getId());
                overrideShiftRepository.save(os);
            }
        }

        return convertOverrideToDto(override);
    }

    @Transactional
    public void deleteOverride(Long id) {
        overrideShiftRepository.deleteByDateOverrideId(id);
        dateOverrideRepository.deleteById(id);
    }

    // ─── Available Slot Generation ────────────────────────────────────

    public List<SlotDto> getAvailableSlots(String branchName, LocalDate date) {
        Branch branch = resolveBranch(branchName);

        // Step 1: Check for date override
        Optional<DateOverride> overrideOpt = dateOverrideRepository.findByBranchIdAndOverrideDate(branch.getId(), date);

        if (overrideOpt.isPresent()) {
            DateOverride override = overrideOpt.get();
            if (override.getIsClosed() != null && override.getIsClosed()) {
                return new ArrayList<>(); // Closed for the day
            }
            // Generate slots from override shifts
            List<OverrideShift> overrideShifts = overrideShiftRepository.findByDateOverrideId(override.getId());
            return generateSlotsFromShifts(branchName, date, overrideShifts);
        }

        // Step 2: Fall back to weekly schedule
        int dayOfWeek = date.getDayOfWeek().getValue();
        Optional<WeeklySchedule> weeklyOpt = weeklyScheduleRepository.findByBranchIdAndDayOfWeek(branch.getId(), dayOfWeek);

        if (weeklyOpt.isEmpty()) {
            return new ArrayList<>(); // No schedule means closed
        }

        WeeklySchedule weekly = weeklyOpt.get();
        if (weekly.getIsClosed() != null && weekly.getIsClosed()) {
            return new ArrayList<>(); // Closed
        }

        // Generate slots from weekly shifts
        List<WeeklyShift> weeklyShifts = weeklyShiftRepository.findByWeeklyScheduleId(weekly.getId());
        return generateSlotsFromShifts(branchName, date, weeklyShifts);
    }

    /**
     * Generic slot generator that works with both WeeklyShift and OverrideShift
     * (they share the same getShiftName/getStartTime/getEndTime pattern).
     */
    private <T> List<SlotDto> generateSlotsFromShifts(String branchName, LocalDate date, List<T> shifts) {
        List<SlotDto> slots = new ArrayList<>();

        for (T shift : shifts) {
            String shiftName;
            LocalTime startTime;
            LocalTime endTime;

            if (shift instanceof WeeklyShift ws) {
                shiftName = ws.getShiftName();
                startTime = ws.getStartTime();
                endTime = ws.getEndTime();
            } else if (shift instanceof OverrideShift os) {
                shiftName = os.getShiftName();
                startTime = os.getStartTime();
                endTime = os.getEndTime();
            } else {
                continue;
            }

            LocalTime current = startTime;
            while (current.isBefore(endTime)) {
                slots.add(new SlotDto(current.format(slotFormatter), true, shiftName));
                current = current.plusMinutes(30);
            }
        }

        // Cross-reference with booked appointments and calculate total duration
        List<Appointment> bookedAppointments = appointmentRepository.findByBranchAndAppointmentDate(branchName, date);
        List<String> bookedTimeSlots = new ArrayList<>();
        
        for (Appointment app : bookedAppointments) {
            if (app.getStatus() == AppointmentStatus.PENDING || app.getStatus() == AppointmentStatus.CONFIRMED) {
                int totalDurationMinutes = 0;
                List<com.hailsalon.entity.AppointmentService> mappings = appointmentServiceRepository.findByAppointmentId(app.getId());
                if (mappings != null && !mappings.isEmpty()) {
                    for (com.hailsalon.entity.AppointmentService mapping : mappings) {
                        SalonService s = salonServiceRepository.findById(mapping.getServiceId()).orElse(null);
                        if (s != null && s.getDuration() != null) {
                            String dStr = s.getDuration().replaceAll("[^0-9]", "");
                            if (!dStr.isEmpty()) {
                                totalDurationMinutes += Integer.parseInt(dStr);
                            } else {
                                totalDurationMinutes += 45;
                            }
                        } else {
                            totalDurationMinutes += 45;
                        }
                    }
                } else {
                    totalDurationMinutes = 45; // Default if no services
                }
                
                // Add 15-minute buffer after the appointment
                int totalDurationWithBuffer = totalDurationMinutes + 15;
                int slotsToBlock = (int) Math.ceil((double) totalDurationWithBuffer / 30.0);
                if (slotsToBlock < 1) slotsToBlock = 1;
                
                try {
                    LocalTime appStartTime = LocalTime.parse(app.getTimeSlot(), slotFormatter);
                    for (int i = 0; i < slotsToBlock; i++) {
                        bookedTimeSlots.add(appStartTime.plusMinutes(i * 30).format(slotFormatter));
                    }
                } catch (Exception e) {
                    bookedTimeSlots.add(app.getTimeSlot());
                }
            }
        }

        for (SlotDto slot : slots) {
            if (bookedTimeSlots.contains(slot.getTime())) {
                slot.setAvailable(false);
            }
        }

        // Mark past time slots as unavailable if the date is today
        if (date.equals(LocalDate.now())) {
            LocalTime now = LocalTime.now();
            for (SlotDto slot : slots) {
                try {
                    LocalTime slotTime = LocalTime.parse(slot.getTime(), slotFormatter);
                    // Add 30-minute buffer — can't book a slot starting within the next 30 mins
                    if (slotTime.isBefore(now.plusMinutes(30))) {
                        slot.setAvailable(false);
                    }
                } catch (Exception e) {
                    // ignore parsing errors
                }
            }
        }

        return slots;
    }

    // ─── DTO Converters ───────────────────────────────────────────────

    private WeeklyScheduleDto convertWeeklyToDto(WeeklySchedule schedule) {
        WeeklyScheduleDto dto = new WeeklyScheduleDto();
        dto.setId(schedule.getId());
        dto.setBranchId(schedule.getBranchId());
        dto.setBranchName(getBranchName(schedule.getBranchId()));
        dto.setDayOfWeek(schedule.getDayOfWeek());
        dto.setIsClosed(schedule.getIsClosed());

        List<WeeklyShift> shifts = weeklyShiftRepository.findByWeeklyScheduleId(schedule.getId());
        if (shifts != null && !shifts.isEmpty()) {
            dto.setShifts(shifts.stream()
                    .map(s -> new ShiftDto(s.getId(), s.getShiftName(), s.getStartTime(), s.getEndTime()))
                    .collect(Collectors.toList()));
        } else {
            dto.setShifts(new ArrayList<>());
        }

        return dto;
    }

    private DateOverrideDto convertOverrideToDto(DateOverride override) {
        DateOverrideDto dto = new DateOverrideDto();
        dto.setId(override.getId());
        dto.setBranchId(override.getBranchId());
        dto.setBranchName(getBranchName(override.getBranchId()));
        dto.setOverrideDate(override.getOverrideDate());
        dto.setIsClosed(override.getIsClosed());

        List<OverrideShift> shifts = overrideShiftRepository.findByDateOverrideId(override.getId());
        if (shifts != null && !shifts.isEmpty()) {
            dto.setShifts(shifts.stream()
                    .map(s -> new ShiftDto(s.getId(), s.getShiftName(), s.getStartTime(), s.getEndTime()))
                    .collect(Collectors.toList()));
        } else {
            dto.setShifts(new ArrayList<>());
        }

        return dto;
    }

    public Map<String, List<ShiftDto>> getPublicRegularHours() {
        Map<String, List<ShiftDto>> result = new HashMap<>();
        List<Branch> branches = branchRepository.findAll();
        for (Branch branch : branches) {
            // Get shifts for Monday (day 1) as representative of regular hours
            Optional<WeeklySchedule> mondaySchedule = weeklyScheduleRepository.findByBranchIdAndDayOfWeek(branch.getId(), 1);
            if (mondaySchedule.isPresent()) {
                List<WeeklyShift> shifts = weeklyShiftRepository.findByWeeklyScheduleId(mondaySchedule.get().getId());
                result.put(branch.getName(), shifts.stream()
                        .map(s -> new ShiftDto(s.getId(), s.getShiftName(), s.getStartTime(), s.getEndTime()))
                        .collect(Collectors.toList()));
            } else {
                result.put(branch.getName(), new ArrayList<>());
            }
        }
        return result;
    }
}
