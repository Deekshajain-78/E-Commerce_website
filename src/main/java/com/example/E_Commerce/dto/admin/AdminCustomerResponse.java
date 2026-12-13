package com.example.E_Commerce.dto.admin;

import java.math.BigDecimal;
import java.time.Instant;

public record AdminCustomerResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        boolean active,
        Instant createdAt,
        long orderCount,
        BigDecimal totalSpent
) {
}
