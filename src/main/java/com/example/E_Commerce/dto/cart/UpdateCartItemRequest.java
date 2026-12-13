package com.example.E_Commerce.dto.cart;

import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.NotNull;

public record UpdateCartItemRequest(
        @NotNull @Positive Integer quantity
) {
}
