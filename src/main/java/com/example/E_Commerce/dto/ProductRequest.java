package com.example.E_Commerce.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ProductRequest(
        Long categoryId,

        @NotBlank @Size(max = 100)
        String sku,

        @NotBlank @Size(max = 200)
        String name,

        @NotBlank @Size(max = 200)
        @Pattern(regexp = "^[a-z0-9]+(?:-[a-z0-9]+)*$")
        String slug,

        @Size(max = 5000)
        String description,

        @NotNull @DecimalMin("0.00")
        BigDecimal price,

        Boolean active,

        @Size(max = 2048)
        String imageUrl
) {
}
