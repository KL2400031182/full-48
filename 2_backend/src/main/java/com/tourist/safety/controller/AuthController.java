package com.tourist.safety.controller;

import com.tourist.safety.dto.AuthRequest;
import com.tourist.safety.dto.AuthResponse;
import com.tourist.safety.dto.DeviceAuthRequest;
import com.tourist.safety.dto.RegisterRequest;
import com.tourist.safety.entity.UserEntity;
import com.tourist.safety.security.JwtTokenProvider;
import com.tourist.safety.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/device-auth")
    public ResponseEntity<AuthResponse> deviceAuth(@RequestBody DeviceAuthRequest request) {
        AuthResponse response = authService.deviceAuth(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMe(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            UserEntity demo = authService.getUserById("usr_demo_04");
            return ResponseEntity.ok(Map.of("user", demo != null ? demo : Map.of()));
        }

        String token = authHeader.substring(7);
        if (!jwtTokenProvider.validateToken(token)) {
            UserEntity demo = authService.getUserById("usr_demo_04");
            return ResponseEntity.ok(Map.of("user", demo != null ? demo : Map.of()));
        }

        String userId = jwtTokenProvider.getUserIdFromToken(token);
        UserEntity user = authService.getUserById(userId);
        return ResponseEntity.ok(Map.of("user", user));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody UserEntity updateData) {
        String userId = "usr_demo_04";
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            if (jwtTokenProvider.validateToken(token)) {
                userId = jwtTokenProvider.getUserIdFromToken(token);
            }
        }

        UserEntity updated = authService.updateUserProfile(userId, updateData);
        return ResponseEntity.ok(Map.of("success", true, "user", updated));
    }
}
