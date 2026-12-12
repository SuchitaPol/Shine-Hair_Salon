package com.hailsalon.service;

import com.hailsalon.dto.EmployeeRequestDto;
import com.hailsalon.dto.EmployeeResponseDto;
import com.hailsalon.dto.SalonServiceResponseDto;
import com.hailsalon.entity.Employee;
import com.hailsalon.entity.SalonService;
import com.hailsalon.repository.EmployeeRepository;
import com.hailsalon.repository.SalonServiceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final SalonServiceRepository salonServiceRepository;

    public EmployeeService(EmployeeRepository employeeRepository, SalonServiceRepository salonServiceRepository) {
        this.employeeRepository = employeeRepository;
        this.salonServiceRepository = salonServiceRepository;
    }

    public List<EmployeeResponseDto> getAllEmployees() {
        return employeeRepository.findAll().stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    public List<EmployeeResponseDto> getEmployeesByServices(List<Long> serviceIds) {
        if (serviceIds == null || serviceIds.isEmpty()) {
            return getAllEmployees();
        }
        return employeeRepository.findAll().stream()
                .filter(emp -> {
                    Set<Long> empServiceIds = emp.getServices().stream()
                            .map(SalonService::getId)
                            .collect(Collectors.toSet());
                    return empServiceIds.containsAll(serviceIds);
                })
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    public EmployeeResponseDto getEmployeeById(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        return mapToResponseDto(employee);
    }

    @Transactional
    public EmployeeResponseDto createEmployee(EmployeeRequestDto requestDto) {
        Employee employee = new Employee();
        updateEmployeeFields(employee, requestDto);
        Employee savedEmployee = employeeRepository.save(employee);
        return mapToResponseDto(savedEmployee);
    }

    @Transactional
    public EmployeeResponseDto updateEmployee(Long id, EmployeeRequestDto requestDto) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        updateEmployeeFields(employee, requestDto);
        Employee savedEmployee = employeeRepository.save(employee);
        return mapToResponseDto(savedEmployee);
    }

    @Transactional
    public void deleteEmployee(Long id) {
        if (!employeeRepository.existsById(id)) {
            throw new RuntimeException("Employee not found");
        }
        employeeRepository.deleteById(id);
    }

    private void updateEmployeeFields(Employee employee, EmployeeRequestDto requestDto) {
        employee.setName(requestDto.getName());
        employee.setRole(requestDto.getRole());
        employee.setSkills(requestDto.getSkills());
        employee.setAvailability(requestDto.getAvailability());
        employee.setBranch(requestDto.getBranch());

        if (requestDto.getServiceIds() != null) {
            List<SalonService> services = salonServiceRepository.findAllById(requestDto.getServiceIds());
            employee.setServices(new HashSet<>(services));
        } else {
            employee.setServices(new HashSet<>());
        }
    }

    private EmployeeResponseDto mapToResponseDto(Employee employee) {
        EmployeeResponseDto dto = new EmployeeResponseDto();
        dto.setId(employee.getId());
        dto.setName(employee.getName());
        dto.setRole(employee.getRole());
        dto.setSkills(employee.getSkills());
        dto.setAvailability(employee.getAvailability());
        dto.setBranch(employee.getBranch());
        dto.setCreatedAt(employee.getCreatedAt());
        dto.setUpdatedAt(employee.getUpdatedAt());

        List<SalonServiceResponseDto> services = employee.getServices().stream()
                .map(s -> new SalonServiceResponseDto(
                        s.getId(), s.getName(), s.getPrice(), s.getDuration(),
                        s.getBranch(), s.getCreatedAt(), s.getUpdatedAt()))
                .collect(Collectors.toList());
        dto.setServices(services);

        return dto;
    }
}
