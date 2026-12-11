package com.example.E_Commerce.dto;

import java.time.Instant;

public record CategoryResponse(
        Long id,
        Long parentId,
        String parentName,
        String name,
        String slug,
        String description,
        boolean active,
        Instant createdAt,
        Instant updatedAt
) {
}
