package com.cleancity.pune.service;

import com.cleancity.pune.dto.request.LoginRequest;
import com.cleancity.pune.dto.request.RegisterRequest;
import com.cleancity.pune.entity.User;
import com.cleancity.pune.enums.Role;
import com.cleancity.pune.exception.ResourceNotFoundException;
import com.cleancity.pune.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final UserRepository userRepository;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User register(RegisterRequest request) {
        User user = new User();
        user.setName(request.name());
        user.setEmail(request.email());
        user.setPassword(request.password());
        user.setPhone(request.phone());
        user.setRole(request.role() == null ? Role.CITIZEN : request.role());
        return userRepository.save(user);
    }

    public User login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!user.getPassword().equals(request.password())) {
            throw new ResourceNotFoundException("Invalid credentials");
        }
        return user;
    }

    public User currentUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
