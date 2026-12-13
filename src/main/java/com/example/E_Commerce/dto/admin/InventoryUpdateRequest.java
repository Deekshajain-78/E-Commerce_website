package com.example.E_Commerce.dto.admin;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record InventoryUpdateRequest(
        @NotNull @PositiveOrZero Integer quantity,
        @NotNull @PositiveOrZero Integer reservedQuantity
) {
}
