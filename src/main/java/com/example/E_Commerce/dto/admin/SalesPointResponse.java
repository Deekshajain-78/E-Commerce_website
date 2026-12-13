package com.example.E_Commerce.dto.admin;

import java.math.BigDecimal;

public record SalesPointResponse(
        String period,
        BigDecimal revenue,
        long orders
) {
}
