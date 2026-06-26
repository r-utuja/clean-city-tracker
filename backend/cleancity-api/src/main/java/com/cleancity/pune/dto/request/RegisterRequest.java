package com.cleancity.pune.dto.request;

import com.cleancity.pune.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record RegisterRequest(@NotBlank String name, @Email String email, @NotBlank String password, String phone, Role role) {
}
