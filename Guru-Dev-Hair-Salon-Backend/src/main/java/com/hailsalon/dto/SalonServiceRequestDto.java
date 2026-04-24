package com.hailsalon.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Pattern;

public class SalonServiceRequestDto {

    @NotBlank(message = "Service name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    @Pattern(regexp = "^[a-zA-Z0-9\\s&+\\-'()]+$", message = "Name contains invalid characters")
    private String name;

    @NotNull(message = "Price is required")
    @Positive(message = "Price must be a positive number")
    @Max(value = 100000, message = "Price cannot exceed ₹1,00,000")
    private Double price;

    @NotBlank(message = "Duration is required")
    @Size(min = 1, max = 50, message = "Duration must be between 1 and 50 characters")
    private String duration;

    @NotBlank(message = "Branch is required")
    @Pattern(regexp = "^(Men|Women|Both)$", message = "Branch must be Men, Women, or Both")
    private String branch;

    // Default constructor
    public SalonServiceRequestDto() {
    }

    // Parameterized constructor
    public SalonServiceRequestDto(String name, Double price, String duration, String branch) {
        this.name = name;
        this.price = price;
        this.duration = duration;
        this.branch = branch;
    }

    // Getters and Setters
    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public String getDuration() {
        return duration;
    }

    public void setDuration(String duration) {
        this.duration = duration;
    }

    public String getBranch() {
        return branch;
    }

    public void setBranch(String branch) {
        this.branch = branch;
    }
}
