package com.example.E_Commerce.service;

import com.example.E_Commerce.dto.auth.AuthResponse;
import com.example.E_Commerce.dto.auth.ChangePasswordRequest;
import com.example.E_Commerce.dto.auth.LoginRequest;
import com.example.E_Commerce.dto.auth.RegisterRequest;
import com.example.E_Commerce.dto.auth.UpdateProfileRequest;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse getCurrentUser(String email);
    AuthResponse updateProfile(String email, UpdateProfileRequest request);
    void changePassword(String email, ChangePasswordRequest request);
}
