package com.example.E_Commerce.dto.admin;

import java.math.BigDecimal;

public record CategorySalesResponse(
        String category,
        BigDecimal revenue,
        double percentage
) {
}
