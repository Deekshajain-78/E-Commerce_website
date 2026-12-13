package com.example.E_Commerce.dto.auth;

import java.util.Set;

public record AuthResponse(
        String accessToken,
        String tokenType,
        long expiresAt,
        Long userId,
        String email,
        String firstName,
        String lastName,
        String phone,
        Set<String> roles
) {
}
