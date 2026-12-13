package com.example.E_Commerce.dto.cart;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record CartItemRequest(
        @NotNull Long productId,
        @NotNull @Positive Integer quantity,
        @Size(max = 10) String size
) {
}
