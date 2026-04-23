package com.hailsalon.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class EmployeeRequestDto {

    @NotBlank(message = "Employee name is required")
    private String name;

    @NotBlank(message = "Role is required")
    private String role;

    private String skills;

    private String availability;

    @NotBlank(message = "Branch is required")
    private String branch;

    private List<Long> serviceIds;

    public EmployeeRequestDto() {
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getSkills() {
        return skills;
    }

    public void setSkills(String skills) {
        this.skills = skills;
    }

    public String getAvailability() {
        return availability;
    }

    public void setAvailability(String availability) {
        this.availability = availability;
    }

    public String getBranch() {
        return branch;
    }

    public void setBranch(String branch) {
        this.branch = branch;
    }

    public List<Long> getServiceIds() {
        return serviceIds;
    }

    public void setServiceIds(List<Long> serviceIds) {
        this.serviceIds = serviceIds;
    }
}
