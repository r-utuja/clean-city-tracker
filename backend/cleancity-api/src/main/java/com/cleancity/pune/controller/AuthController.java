package com.cleancity.pune.controller;

import com.cleancity.pune.dto.request.LoginRequest;
import com.cleancity.pune.dto.request.RegisterRequest;
import com.cleancity.pune.entity.User;
import com.cleancity.pune.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public User register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public User login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public User me(@RequestParam Long userId) {
        return authService.currentUser(userId);
    }
}
