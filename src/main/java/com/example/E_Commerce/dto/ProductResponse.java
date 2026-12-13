package com.example.E_Commerce.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record ProductResponse(
        Long id,
        Long categoryId,
        String categoryName,
        String sku,
        String name,
        String slug,
        String description,
        BigDecimal price,
        boolean active,
        String imageUrl,
        Instant createdAt,
        Instant updatedAt
) {
}
