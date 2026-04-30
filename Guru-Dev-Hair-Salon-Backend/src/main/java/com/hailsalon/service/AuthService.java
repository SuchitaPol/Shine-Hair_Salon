package com.hailsalon.service;

import com.hailsalon.dto.LoginRequestDto;
import com.hailsalon.entity.User;
import com.hailsalon.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;

    @Value("${admin.email}")
    private String adminEmail;

    @Value("${admin.password}")
    private String adminPassword;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostConstruct
    public void seedAdmin() {
        if (userRepository.findByEmail(adminEmail).isEmpty()) {
            User admin = new User(adminEmail, adminPassword, "ADMIN");
            userRepository.save(admin);
            System.out.println("Admin user seeded successfully.");
        }
    }

    public String authenticate(LoginRequestDto loginRequest) {
        Optional<User> userOptional = userRepository.findByEmail(loginRequest.getEmail());
        if (userOptional.isEmpty()) {
            return "invalid email";
        }
        
        User user = userOptional.get();
        if (!user.getPassword().equals(loginRequest.getPassword())) {
            return "invalid password";
        }
        
        return "SUCCESS";
    }

    public boolean login(LoginRequestDto loginRequest) {
        Optional<User> userOptional = userRepository.findByEmail(loginRequest.getEmail());
        if (userOptional.isPresent()) {
            User user = userOptional.get();
            return user.getPassword().equals(loginRequest.getPassword());
        }
        return false;
    }
}
