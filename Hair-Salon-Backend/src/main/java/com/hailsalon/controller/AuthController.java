package com.hailsalon.controller;

import com.hailsalon.dto.LoginRequestDto;
import com.hailsalon.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequestDto loginRequest) {
        try {
            String token = authService.authenticate(loginRequest);
            return ResponseEntity.ok(Map.of(
                    "message", "Login successful",
                    "email", loginRequest.getEmail(),
                    "role", "ADMIN",
                    "token", token
            ));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid email or password"));
        }
    }
}
